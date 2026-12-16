using HNTech.Core.DTOs.Orders;
using HNTech.Core.Entities;
using HNTech.Core.Services.Interfaces;
using MediatR;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace HNTech.Core.Features.Queries.Orders
{
    public record GetAllOrdersQuery(
            string? Keyword = null,
            OrderStatus? Status = null,
            PaymentStatus? PaymentStatus = null,
            int? UserId = null) : IRequest<List<OrderDto>>;

    public class GetAllOrdersQueryHandler : IRequestHandler<GetAllOrdersQuery, List<OrderDto>>
    {
        private readonly IOrderService _orderService;

        public GetAllOrdersQueryHandler(IOrderService orderService)
        {
            _orderService = orderService;
        }

        public Task<List<OrderDto>> Handle(GetAllOrdersQuery request, CancellationToken cancellationToken)
            => _orderService.GetAllAsync(
                request.Keyword,
                request.Status,
                request.PaymentStatus,
                request.UserId,
                cancellationToken);
    }
}
