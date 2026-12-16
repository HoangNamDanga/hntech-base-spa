using HNTech.Core.DTOs.Banner;
using HNTech.Core.Services.Interfaces;
using MediatR;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace HNTech.Core.Features.Queries.Banner
{
    public record GetBannersQuery(bool? IsActive = null) : IRequest<List<BannerDto>>;

    public class GetBannersHandler : IRequestHandler<GetBannersQuery, List<BannerDto>>
    {
        private readonly IBannerService _bannerService;

        public GetBannersHandler(IBannerService bannerService)
        {
            _bannerService = bannerService;
        }

        public async Task<List<BannerDto>> Handle(GetBannersQuery request, CancellationToken cancellationToken)
        {
            return await _bannerService.GetAllAsync(request.IsActive);
        }
    }
}
