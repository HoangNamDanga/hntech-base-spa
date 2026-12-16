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
    public record UpdateOrderStatusCommand(int Id, UpdateOrderStatusDto Dto) : IRequest<OrderDto?>;

    public class UpdateOrderStatusCommandHandler : IRequestHandler<UpdateOrderStatusCommand, OrderDto?>
    {
        private readonly IOrderService _orderService;

        public UpdateOrderStatusCommandHandler(IOrderService orderService)
        {
            _orderService = orderService;
        }

        public Task<OrderDto?> Handle(UpdateOrderStatusCommand request, CancellationToken cancellationToken)
            => _orderService.UpdateStatusAsync(request.Id, request.Dto, cancellationToken);
    }
}
