using HNTech.Core.DTOs.Banner;
using HNTech.Core.Services.Interfaces;
using MediatR;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace HNTech.Core.Features.Command.Banner
{
    public record UpdateBannerCommand(int Id, UpdateBannerDto Request) : IRequest<BannerDto?>;

    public class UpdateBannerHandler : IRequestHandler<UpdateBannerCommand, BannerDto?>
    {
        private readonly IBannerService _bannerService;

        public UpdateBannerHandler(IBannerService bannerService)
        {
            _bannerService = bannerService;
        }

        public async Task<BannerDto?> Handle(UpdateBannerCommand request, CancellationToken cancellationToken)
        {
            return await _bannerService.UpdateAsync(request.Id, request.Request);
        }
    }
}
