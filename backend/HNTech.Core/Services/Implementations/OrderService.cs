using AutoMapper;
using AutoMapper.QueryableExtensions;
using HNTech.Core.Data;
using HNTech.Core.DTOs.Notifications;
using HNTech.Core.DTOs.Orders;
using HNTech.Core.Entities;
using HNTech.Core.Services.Interfaces;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.Logging;

namespace HNTech.Core.Services.Implementations
{
    public class OrderService : IOrderService
    {
        private readonly ApplicationDbContext _db;
        private readonly IMapper _mapper;
        private readonly INotificationService _notificationService;
        private readonly ILogger<OrderService> _logger;
        private readonly ITelegramBookingNotifier? _telegramNotifier;

        public OrderService(
            ApplicationDbContext db,
            IMapper mapper,
            INotificationService notificationService,
            ILogger<OrderService> logger,
            ITelegramBookingNotifier? telegramNotifier = null)
        {
            _db = db;
            _mapper = mapper;
            _notificationService = notificationService;
            _logger = logger;
            _telegramNotifier = telegramNotifier;
        }

        public async Task<List<OrderDto>> GetAllAsync(
            string? keyword = null,
            OrderStatus? status = null,
            PaymentStatus? paymentStatus = null,
            int? userId = null,
            CancellationToken cancellationToken = default)
        {
            var query = _db.Orders
                .AsNoTracking()
                .AsQueryable();

            if (!string.IsNullOrWhiteSpace(keyword))
            {
                var trimmed = keyword.Trim().ToLower();
                query = query.Where(o =>
                    o.OrderCode.ToLower().Contains(trimmed) ||
                    o.CustomerName.ToLower().Contains(trimmed) ||
                    o.CustomerPhone.ToLower().Contains(trimmed) ||
                    (o.CustomerEmail != null && o.CustomerEmail.ToLower().Contains(trimmed)));
            }

            if (status.HasValue)
            {
                query = query.Where(o => o.Status == status.Value);
            }

            if (paymentStatus.HasValue)
            {
                query = query.Where(o => o.PaymentStatus == paymentStatus.Value);
            }

            if (userId.HasValue)
            {
                query = query.Where(o => o.UserId == userId.Value);
            }

            return await query
                .OrderByDescending(o => o.CreatedAt)
                .ThenByDescending(o => o.Id)
                .ProjectTo<OrderDto>(_mapper.ConfigurationProvider)
                .ToListAsync(cancellationToken);
        }

        public async Task<OrderDto?> GetByIdAsync(int id, CancellationToken cancellationToken = default)
        {
            return await _db.Orders
                .AsNoTracking()
                .Where(o => o.Id == id)
                .ProjectTo<OrderDto>(_mapper.ConfigurationProvider)
                .FirstOrDefaultAsync(cancellationToken);
        }

        public async Task<OrderDto?> GetByOrderCodeAsync(string orderCode, CancellationToken cancellationToken = default)
        {
            var normalizedCode = orderCode.Trim().ToUpperInvariant();
            return await _db.Orders
                .AsNoTracking()
                .Where(o => o.OrderCode.ToUpper() == normalizedCode)
                .ProjectTo<OrderDto>(_mapper.ConfigurationProvider)
                .FirstOrDefaultAsync(cancellationToken);
        }

        public async Task<OrderDto> CreateAsync(CreateOrderDto dto, CancellationToken cancellationToken = default)
        {
            if (string.IsNullOrWhiteSpace(dto.CustomerName))
                throw new InvalidOperationException("Tên khách hàng không được để trống.");

            if (string.IsNullOrWhiteSpace(dto.CustomerPhone))
                throw new InvalidOperationException("Số điện thoại khách hàng không được để trống.");

            if (string.IsNullOrWhiteSpace(dto.ShippingAddress))
                throw new InvalidOperationException("Địa chỉ giao hàng không được để trống.");

            if (dto.Items == null || dto.Items.Count == 0)
                throw new InvalidOperationException("Đơn hàng phải có ít nhất 1 sản phẩm.");

            if (dto.ShippingFee < 0 || dto.DiscountAmount < 0)
                throw new InvalidOperationException("Phí vận chuyển hoặc tiền giảm giá không hợp lệ.");

            var groupedItems = dto.Items
                .GroupBy(i => i.ProductId)
                .Select(g => new
                {
                    ProductId = g.Key,
                    Quantity = g.Sum(x => x.Quantity)
                })
                .ToList();

            if (groupedItems.Any(i => i.Quantity <= 0))
                throw new InvalidOperationException("Số lượng sản phẩm phải lớn hơn 0.");

            var productIds = groupedItems.Select(i => i.ProductId).ToList();
            var products = await _db.Products
                .Where(p => productIds.Contains(p.Id))
                .ToDictionaryAsync(p => p.Id, cancellationToken);

            await using var transaction = await _db.Database.BeginTransactionAsync(cancellationToken);

            var order = _mapper.Map<Order>(dto);
            order.CustomerName = dto.CustomerName.Trim();
            order.CustomerPhone = dto.CustomerPhone.Trim();
            order.CustomerEmail = string.IsNullOrWhiteSpace(dto.CustomerEmail) ? null : dto.CustomerEmail.Trim();
            order.ShippingAddress = dto.ShippingAddress.Trim();
            order.Note = string.IsNullOrWhiteSpace(dto.Note) ? null : dto.Note.Trim();
            order.PaymentMethod = string.IsNullOrWhiteSpace(dto.PaymentMethod) ? "COD" : dto.PaymentMethod.Trim();
            order.Status = OrderStatus.Pending;
            order.PaymentStatus = PaymentStatus.Unpaid;
            order.CreatedAt = DateTime.UtcNow;
            order.OrderCode = await GenerateOrderCodeAsync(order.CreatedAt, cancellationToken);

            decimal subTotal = 0;

            foreach (var itemReq in groupedItems)
            {
                if (!products.TryGetValue(itemReq.ProductId, out var product))
                    throw new InvalidOperationException($"Sản phẩm (Id={itemReq.ProductId}) không tồn tại.");

                if (!product.IsActive)
                    throw new InvalidOperationException($"Sản phẩm '{product.Title}' hiện không còn kinh doanh.");

                if (product.StockQuantity < itemReq.Quantity)
                    throw new InvalidOperationException(
                        $"Sản phẩm '{product.Title}' không đủ tồn kho (còn {product.StockQuantity}).");

                product.StockQuantity -= itemReq.Quantity;
                product.UpdatedAt = DateTime.UtcNow;

                var unitPrice = product.Price;
                var lineTotal = unitPrice * itemReq.Quantity;
                subTotal += lineTotal;

                order.Items.Add(new OrderItem
                {
                    ProductId = product.Id,
                    ProductName = product.Title,
                    ProductSku = product.Sku,
                    ThumbnailUrl = product.ThumbnailUrl,
                    UnitPrice = unitPrice,
                    Quantity = itemReq.Quantity,
                    LineTotal = lineTotal
                });
            }

            order.SubTotal = subTotal;
            order.TotalAmount = Math.Max(0, subTotal + dto.ShippingFee - dto.DiscountAmount);

            _db.Orders.Add(order);
            await _db.SaveChangesAsync(cancellationToken);
            await transaction.CommitAsync(cancellationToken);

            try
            {
                await _notificationService.CreateAsync(
                    new CreateNotificationDto
                    {
                        Title = $"Đơn hàng mới {order.OrderCode}",
                        Body = $"{order.CustomerName} đặt {order.Items.Sum(x => x.Quantity)} SP ({order.TotalAmount:N0}đ • {order.PaymentMethod}).",
                        Href = "/admin/orders",
                        Audience = "Admin"
                    });
            }
            catch (Exception ex)
            {
                _logger.LogWarning(
                    ex,
                    "Không tạo được thông báo nội bộ cho Order Id={Id} ({Code})",
                    order.Id,
                    order.OrderCode);
            }

            if (_telegramNotifier != null)
            {
                try
                {
                    var vnTime = TimeZoneInfo.ConvertTimeFromUtc(
                        order.CreatedAt,
                        GetVietnamTimeZone());

                    var itemsSummary = string.Join(
                        ", ",
                        order.Items.Select(i => $"{i.ProductName} x{i.Quantity}"));

                    await _telegramNotifier.SendOrderAlertAsync(
                        new OrderAlertMessage(
                            OrderId: order.Id,
                            OrderCode: order.OrderCode,
                            CustomerName: order.CustomerName,
                            PhoneNumber: order.CustomerPhone,
                            Email: string.IsNullOrWhiteSpace(order.CustomerEmail)
                                ? "Không có email"
                                : order.CustomerEmail,
                            ShippingAddress: order.ShippingAddress,
                            PaymentMethod: order.PaymentMethod,
                            TotalAmount: order.TotalAmount,
                            ItemCount: order.Items.Sum(i => i.Quantity),
                            ItemsSummary: itemsSummary,
                            CreatedAtVn: vnTime,
                            Note: order.Note
                        ),
                        CancellationToken.None);
                }
                catch (Exception ex)
                {
                    _logger.LogWarning(
                        ex,
                        "Không gửi được thông báo Telegram cho Order Id={Id} ({Code})",
                        order.Id,
                        order.OrderCode);
                }
            }

            return (await GetByIdAsync(order.Id, cancellationToken))!;
        }

        public async Task<OrderDto?> UpdateStatusAsync(
            int id,
            UpdateOrderStatusDto dto,
            CancellationToken cancellationToken = default)
        {
            var order = await _db.Orders
                .Include(o => o.Items)
                .FirstOrDefaultAsync(o => o.Id == id, cancellationToken);

            if (order == null)
                return null;

            if (dto.Status == OrderStatus.Cancelled && order.Status != OrderStatus.Cancelled)
            {
                await RestoreStockAsync(order.Items, cancellationToken);
            }

            order.Status = dto.Status;
            if (dto.PaymentStatus.HasValue)
            {
                order.PaymentStatus = dto.PaymentStatus.Value;
            }

            if (dto.Note != null)
            {
                order.Note = dto.Note.Trim();
            }

            order.UpdatedAt = DateTime.UtcNow;

            await _db.SaveChangesAsync(cancellationToken);
            return await GetByIdAsync(order.Id, cancellationToken);
        }

        public async Task<bool> CancelAsync(int id, CancellationToken cancellationToken = default)
        {
            var order = await _db.Orders
                .Include(o => o.Items)
                .FirstOrDefaultAsync(o => o.Id == id, cancellationToken);

            if (order == null)
                return false;

            if (order.Status == OrderStatus.Completed)
                throw new InvalidOperationException("Không thể hủy đơn hàng đã hoàn thành.");

            if (order.Status != OrderStatus.Cancelled)
            {
                await RestoreStockAsync(order.Items, cancellationToken);
                order.Status = OrderStatus.Cancelled;
                order.UpdatedAt = DateTime.UtcNow;
                await _db.SaveChangesAsync(cancellationToken);
            }

            return true;
        }

        private async Task RestoreStockAsync(
            ICollection<OrderItem> items,
            CancellationToken cancellationToken)
        {
            var productIds = items.Select(i => i.ProductId).Distinct().ToList();
            var products = await _db.Products
                .Where(p => productIds.Contains(p.Id))
                .ToDictionaryAsync(p => p.Id, cancellationToken);

            foreach (var item in items)
            {
                if (products.TryGetValue(item.ProductId, out var product))
                {
                    product.StockQuantity += item.Quantity;
                    product.UpdatedAt = DateTime.UtcNow;
                }
            }
        }

        private async Task<string> GenerateOrderCodeAsync(DateTime utcNow, CancellationToken cancellationToken)
        {
            var datePart = utcNow.ToString("yyyyMMdd");
            var prefix = $"ORD-{datePart}-";

            var countToday = await _db.Orders
                .CountAsync(o => o.OrderCode.StartsWith(prefix), cancellationToken);

            var seq = countToday + 1;
            var code = $"{prefix}{seq:D3}";

            while (await _db.Orders.AnyAsync(o => o.OrderCode == code, cancellationToken))
            {
                seq++;
                code = $"{prefix}{seq:D3}";
            }

            return code;
        }

        private static TimeZoneInfo GetVietnamTimeZone()
        {
            try
            {
                return TimeZoneInfo.FindSystemTimeZoneById("SE Asia Standard Time");
            }
            catch
            {
                return TimeZoneInfo.FindSystemTimeZoneById("Asia/Ho_Chi_Minh");
            }
        }
    }
}
