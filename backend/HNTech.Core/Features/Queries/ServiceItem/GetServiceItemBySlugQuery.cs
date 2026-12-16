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
    public record GetServiceItemBySlugQuery(string Slug) : IRequest<ServiceItemDto?>;

    public class GetServiceItemBySlugHandler : IRequestHandler<GetServiceItemBySlugQuery, ServiceItemDto?>
    {
        private readonly IServiceItemService _serviceItemService;

        public GetServiceItemBySlugHandler(IServiceItemService serviceItemService)
        {
            _serviceItemService = serviceItemService;
        }

        public async Task<ServiceItemDto?> Handle(GetServiceItemBySlugQuery request, CancellationToken cancellationToken)
        {
            return await _serviceItemService.GetBySlugAsync(request.Slug);
        }
    }
}
