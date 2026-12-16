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
    public record GetBannerByIdQuery(int Id) : IRequest<BannerDto?>;

    public class GetBannerByIdHandler : IRequestHandler<GetBannerByIdQuery, BannerDto?>
    {
        private readonly IBannerService _bannerService;

        public GetBannerByIdHandler(IBannerService bannerService)
        {
            _bannerService = bannerService;
        }

        public async Task<BannerDto?> Handle(GetBannerByIdQuery request, CancellationToken cancellationToken)
        {
            return await _bannerService.GetByIdAsync(request.Id);
        }
    }
}
