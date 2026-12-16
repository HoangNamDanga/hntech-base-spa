using HNTech.Core.Services.Interfaces;
using MediatR;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace HNTech.Core.Features.Command.ServiceItem
{
    public record DeleteServiceItemCommand(int Id) : IRequest<bool>;

    public class DeleteServiceItemHandler : IRequestHandler<DeleteServiceItemCommand, bool>
    {
        private readonly IServiceItemService _serviceItemService;

        public DeleteServiceItemHandler(IServiceItemService serviceItemService)
        {
            _serviceItemService = serviceItemService;
        }

        public async Task<bool> Handle(DeleteServiceItemCommand request, CancellationToken cancellationToken)
        {
            return await _serviceItemService.DeleteAsync(request.Id);
        }
    }
}
