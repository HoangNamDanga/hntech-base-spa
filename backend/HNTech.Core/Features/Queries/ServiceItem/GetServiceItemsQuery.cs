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
    public record GetServiceItemsQuery(
        int? CategoryId = null,
        string? CategorySlug = null,
        string? ItemType = null,
        bool? IsFeatured = null,
        bool? IsActive = true,
        string? Search = null) : IRequest<List<ServiceItemDto>>;

    public class GetServiceItemsHandler : IRequestHandler<GetServiceItemsQuery, List<ServiceItemDto>>
    {
        private readonly IServiceItemService _serviceItemService;

        public GetServiceItemsHandler(IServiceItemService serviceItemService)
        {
            _serviceItemService = serviceItemService;
        }

        public async Task<List<ServiceItemDto>> Handle(GetServiceItemsQuery request, CancellationToken cancellationToken)
        {
            return await _serviceItemService.GetListAsync(
                request.CategoryId,
                request.CategorySlug,
                request.ItemType,
                request.IsFeatured,
                request.IsActive,
                request.Search);
        }
    }
}
