using HNTech.Core.DTOs.Orders;
using HNTech.Core.Services.Interfaces;
using MediatR;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace HNTech.Core.Features.Queries.Orders
{
    public record GetOrderByCodeQuery(string OrderCode) : IRequest<OrderDto?>;

    public class GetOrderByCodeQueryHandler : IRequestHandler<GetOrderByCodeQuery, OrderDto?>
    {
        private readonly IOrderService _orderService;

        public GetOrderByCodeQueryHandler(IOrderService orderService)
        {
            _orderService = orderService;
        }

        public Task<OrderDto?> Handle(GetOrderByCodeQuery request, CancellationToken cancellationToken)
            => _orderService.GetByOrderCodeAsync(request.OrderCode, cancellationToken);
    }
}
