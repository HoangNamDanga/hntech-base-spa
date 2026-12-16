using HNTech.Core.Services.Interfaces;
using MediatR;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace HNTech.Core.Features.Command.Orders
{
    public record CancelOrderCommand(int Id) : IRequest<bool>;

    public class CancelOrderCommandHandler : IRequestHandler<CancelOrderCommand, bool>
    {
        private readonly IOrderService _orderService;

        public CancelOrderCommandHandler(IOrderService orderService)
        {
            _orderService = orderService;
        }

        public Task<bool> Handle(CancelOrderCommand request, CancellationToken cancellationToken)
            => _orderService.CancelAsync(request.Id, cancellationToken);
    }
}
