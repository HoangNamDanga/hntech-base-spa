using HNTech.Core.DTOs.Orders;
using HNTech.Core.Services.Interfaces;
using MediatR;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace HNTech.Core.Features.Command.Orders
{
    public record CreateOrderCommand(CreateOrderDto Dto) : IRequest<OrderDto>;

    public class CreateOrderCommandHandler : IRequestHandler<CreateOrderCommand, OrderDto>
    {
        private readonly IOrderService _orderService;

        public CreateOrderCommandHandler(IOrderService orderService)
        {
            _orderService = orderService;
        }

        public Task<OrderDto> Handle(CreateOrderCommand request, CancellationToken cancellationToken)
            => _orderService.CreateAsync(request.Dto, cancellationToken);
    }
}
