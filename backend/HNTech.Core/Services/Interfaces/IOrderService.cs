using HNTech.Core.DTOs.Orders;
using HNTech.Core.Entities;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace HNTech.Core.Services.Interfaces
{
    public interface IOrderService
    {
        Task<List<OrderDto>> GetAllAsync(
            string? keyword = null,
            OrderStatus? status = null,
            PaymentStatus? paymentStatus = null,
            int? userId = null,
            CancellationToken cancellationToken = default);

        Task<OrderDto?> GetByIdAsync(int id, CancellationToken cancellationToken = default);
        Task<OrderDto?> GetByOrderCodeAsync(string orderCode, CancellationToken cancellationToken = default);
        Task<OrderDto> CreateAsync(CreateOrderDto dto, CancellationToken cancellationToken = default);
        Task<OrderDto?> UpdateStatusAsync(int id, UpdateOrderStatusDto dto, CancellationToken cancellationToken = default);
        Task<bool> CancelAsync(int id, CancellationToken cancellationToken = default);
    }
}
