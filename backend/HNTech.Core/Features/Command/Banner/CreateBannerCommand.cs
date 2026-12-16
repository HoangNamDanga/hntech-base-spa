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
    public record CreateBannerCommand(CreateBannerDto Request) : IRequest<BannerDto>;

    public class CreateBannerHandler : IRequestHandler<CreateBannerCommand, BannerDto>
    {
        private readonly IBannerService _bannerService;

        public CreateBannerHandler(IBannerService bannerService)
        {
            _bannerService = bannerService;
        }

        public async Task<BannerDto> Handle(CreateBannerCommand request, CancellationToken cancellationToken)
        {
            return await _bannerService.CreateAsync(request.Request);
        }
    }
}
