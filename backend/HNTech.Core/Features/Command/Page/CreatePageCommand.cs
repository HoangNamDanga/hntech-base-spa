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
    public record CreatePageCommand(CreatePageDto Request) : IRequest<PageDto>;

    public class CreatePageHandler : IRequestHandler<CreatePageCommand, PageDto>
    {
        private readonly IPageService _pageService;

        public CreatePageHandler(IPageService pageService)
        {
            _pageService = pageService;
        }

        public async Task<PageDto> Handle(CreatePageCommand request, CancellationToken cancellationToken)
        {
            return await _pageService.CreateAsync(request.Request);
        }
    }
}
