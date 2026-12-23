using AutoMapper;
using HNTech.Core.Data;
using HNTech.Core.DTOs.ContactRequest;
using HNTech.Core.DTOs.Notifications;
using HNTech.Core.Entities;
using HNTech.Core.Services.Interfaces;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.Logging;
using System;
using System.Collections.Generic;
using System.Globalization;
using System.Linq;
using System.Threading;
using System.Threading.Tasks;

namespace HNTech.Core.Services.Implementations
{
    public class ContractRequestService : IContractRequestService
    {
        private readonly ApplicationDbContext _context;
        private readonly IMapper _mapper;
        private readonly INotificationService _notificationService;
        private readonly ILogger<ContractRequestService> _logger;
        private readonly ITelegramBookingNotifier? _telegramNotifier;

        public ContractRequestService(
            ApplicationDbContext context,
            IMapper mapper,
            INotificationService notificationService,
            ILogger<ContractRequestService> logger,
            ITelegramBookingNotifier? telegramNotifier = null)
        {
            _context = context;
            _mapper = mapper;
            _notificationService = notificationService;
            _logger = logger;
            _telegramNotifier = telegramNotifier;
        }

        public async Task<List<ContactRequestDto>> GetAllAsync(bool? isProcessed = null)
        {
            var query = _context.ContactRequests.AsNoTracking().AsQueryable();

            if (isProcessed.HasValue)
            {
                query = query.Where(x => x.IsProcessed == isProcessed.Value);
            }

            var items = await query
                .OrderByDescending(x => x.SubmittedAt)
                .ThenByDescending(x => x.Id)
                .ToListAsync();

            return _mapper.Map<List<ContactRequestDto>>(items);
        }

        public async Task<ContactRequestDto?> GetByIdAsync(int id)
        {
            var item = await _context.ContactRequests
                .AsNoTracking()
                .FirstOrDefaultAsync(x => x.Id == id);

            return item == null ? null : _mapper.Map<ContactRequestDto>(item);
        }

        public async Task<ContactRequestDto> CreateAsync(CreateContactRequestDto dto)
        {
            var entity = _mapper.Map<ContactRequest>(dto);
            entity.IsProcessed = false;
            entity.SubmittedAt = DateTime.UtcNow;

            _context.ContactRequests.Add(entity);
            await _context.SaveChangesAsync();

            var customerLabel = string.IsNullOrWhiteSpace(dto.FullName)
                ? (dto.Phone ?? dto.Email ?? "Khách hàng")
                : dto.FullName.Trim();

            var sourceLabel = ResolveSourceLabel(entity.TrafficSource);

            try
            {
                await _notificationService.CreateAsync(
                    new CreateNotificationDto
                    {
                        Title = "Yêu cầu liên hệ / đặt lịch Spa mới",
                        Body = $"{customerLabel} vừa gửi yêu cầu đặt lịch từ {sourceLabel}.",
                        Href = "/admin/contacts",
                        Audience = "Admin"
                    });
            }
            catch (Exception ex)
            {
                _logger.LogWarning(
                    ex,
                    "Không tạo được thông báo nội bộ cho ContactRequest Id={Id}",
                    entity.Id);
            }

            if (_telegramNotifier != null)
            {
                try
                {
                    var vnTime = TimeZoneInfo.ConvertTimeFromUtc(
                        entity.SubmittedAt,
                        GetVietnamTimeZone());

                    var serviceOrSubject = string.IsNullOrWhiteSpace(entity.Subject)
                        ? $"Yêu cầu tư vấn Spa #{entity.Id}"
                        : entity.Subject.Trim();

                    var note = string.IsNullOrWhiteSpace(entity.Message)
                        ? "Khách chưa để lại lời nhắn"
                        : entity.Message.Trim();

                    await _telegramNotifier.SendContactAlertAsync(
                        new ContactAlertMessage(
                            RequestId: entity.Id,
                            ServiceOrSubject: serviceOrSubject,
                            Email: string.IsNullOrWhiteSpace(entity.Email)
                                ? "Không có email"
                                : entity.Email.Trim(),
                            Note: note,
                            SubmittedAtVn: vnTime,
                            SourceLabel: sourceLabel,
                            CustomerName: customerLabel,
                            PhoneNumber: string.IsNullOrWhiteSpace(entity.Phone)
                                ? "Chưa nhập"
                                : entity.Phone.Trim()
                        ),
                        CancellationToken.None);
                }
                catch (Exception ex)
                {
                    _logger.LogWarning(
                        ex,
                        "Không gửi được thông báo Telegram cho ContactRequest Id={Id} (Source={Source})",
                        entity.Id,
                        entity.TrafficSource);
                }
            }

            return _mapper.Map<ContactRequestDto>(entity);
        }

        private static string ResolveSourceLabel(string? rawSource)
        {
            var s = (rawSource ?? string.Empty).Trim();
            if (string.IsNullOrEmpty(s))
                return "Website";

            if (s.Contains("facebook", StringComparison.OrdinalIgnoreCase) ||
                s.Contains("fb", StringComparison.OrdinalIgnoreCase))
                return "Facebook Ads";

            if (s.Contains("google", StringComparison.OrdinalIgnoreCase) ||
                s.Contains("gads", StringComparison.OrdinalIgnoreCase))
                return "Google Ads";

            if (s.Contains("zalo", StringComparison.OrdinalIgnoreCase))
                return "Zalo Ads";

            if (s.Equals("website", StringComparison.OrdinalIgnoreCase))
                return "Website";

            return s;
        }


        public async Task<ContactRequestDto?> UpdateAsync(int id, UpdateContactRequestDto dto)
        {
            var existing = await _context.ContactRequests.FirstOrDefaultAsync(x => x.Id == id);
            if (existing == null)
            {
                return null;
            }

            _mapper.Map(dto, existing);
            await _context.SaveChangesAsync();

            return _mapper.Map<ContactRequestDto>(existing);
        }

        public async Task<bool> DeleteAsync(int id)
        {
            var existing = await _context.ContactRequests.FirstOrDefaultAsync(x => x.Id == id);
            if (existing == null)
            {
                return false;
            }

            _context.ContactRequests.Remove(existing);
            await _context.SaveChangesAsync();
            return true;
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
