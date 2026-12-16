using HNTech.Core.DTOs.ServiceItem;
using HNTech.Core.Services.Interfaces;
using MediatR;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace HNTech.Core.Features.Command.ServiceItem
{
    public record UpdateServiceItemCommand(int Id, UpdateServiceItemDto Request) : IRequest<ServiceItemDto?>;

    public class UpdateServiceItemHandler : IRequestHandler<UpdateServiceItemCommand, ServiceItemDto?>
    {
        private readonly IServiceItemService _serviceItemService;

        public UpdateServiceItemHandler(IServiceItemService serviceItemService)
        {
            _serviceItemService = serviceItemService;
        }

        public async Task<ServiceItemDto?> Handle(UpdateServiceItemCommand request, CancellationToken cancellationToken)
        {
            return await _serviceItemService.UpdateAsync(request.Id, request.Request);
        }
    }
}
