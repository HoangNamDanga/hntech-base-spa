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
    public record GetOrderByIdQuery(int Id) : IRequest<OrderDto?>;

    public class GetOrderByIdQueryHandler : IRequestHandler<GetOrderByIdQuery, OrderDto?>
    {
        private readonly IOrderService _orderService;

        public GetOrderByIdQueryHandler(IOrderService orderService)
        {
            _orderService = orderService;
        }

        public Task<OrderDto?> Handle(GetOrderByIdQuery request, CancellationToken cancellationToken)
            => _orderService.GetByIdAsync(request.Id, cancellationToken);
    }
}
