using HNTech.Core.Services.Interfaces;
using MediatR;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace HNTech.Core.Features.Command.Banner
{
    public record DeleteBannerCommand(int Id) : IRequest<bool>;

    public class DeleteBannerHandler : IRequestHandler<DeleteBannerCommand, bool>
    {
        private readonly IBannerService _bannerService;

        public DeleteBannerHandler(IBannerService bannerService)
        {
            _bannerService = bannerService;
        }

        public async Task<bool> Handle(DeleteBannerCommand request, CancellationToken cancellationToken)
        {
            return await _bannerService.DeleteAsync(request.Id);
        }
    }
}
