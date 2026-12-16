using HNTech.Core.DTOs.ServiceItem;
using HNTech.Core.Services.Interfaces;
using MediatR;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace HNTech.Core.Features.Queries.ServiceItem
{
    public record GetServiceItemByIdQuery(int Id) : IRequest<ServiceItemDto?>;

    public class GetServiceItemByIdHandler : IRequestHandler<GetServiceItemByIdQuery, ServiceItemDto?>
    {
        private readonly IServiceItemService _serviceItemService;

        public GetServiceItemByIdHandler(IServiceItemService serviceItemService)
        {
            _serviceItemService = serviceItemService;
        }

        public async Task<ServiceItemDto?> Handle(GetServiceItemByIdQuery request, CancellationToken cancellationToken)
        {
            return await _serviceItemService.GetByIdAsync(request.Id);
        }
    }
}
