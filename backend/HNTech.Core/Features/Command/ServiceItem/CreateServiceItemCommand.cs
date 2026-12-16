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
    public record CreateServiceItemCommand(CreateServiceItemDto Request) : IRequest<ServiceItemDto>;

    public class CreateServiceItemHandler : IRequestHandler<CreateServiceItemCommand, ServiceItemDto>
    {
        private readonly IServiceItemService _serviceItemService;

        public CreateServiceItemHandler(IServiceItemService serviceItemService)
        {
            _serviceItemService = serviceItemService;
        }

        public async Task<ServiceItemDto> Handle(CreateServiceItemCommand request, CancellationToken cancellationToken)
        {
            return await _serviceItemService.CreateAsync(request.Request);
        }
    }
}
