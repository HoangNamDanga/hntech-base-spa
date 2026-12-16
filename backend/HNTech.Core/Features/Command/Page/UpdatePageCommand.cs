using HNTech.Core.DTOs.Page;
using HNTech.Core.Services.Interfaces;
using MediatR;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace HNTech.Core.Features.Command.Page
{
    public record UpdatePageCommand(int Id, UpdatePageDto Request) : IRequest<PageDto?>;

    public class UpdatePageHandler : IRequestHandler<UpdatePageCommand, PageDto?>
    {
        private readonly IPageService _pageService;

        public UpdatePageHandler(IPageService pageService)
        {
            _pageService = pageService;
        }

        public async Task<PageDto?> Handle(UpdatePageCommand request, CancellationToken cancellationToken)
        {
            return await _pageService.UpdateAsync(request.Id, request.Request);
        }
    }
}
