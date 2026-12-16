using HNTech.Core.DTOs.Page;
using HNTech.Core.Services.Interfaces;
using MediatR;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace HNTech.Core.Features.Queries.Page
{
    public record GetPageBySlugQuery(string Slug) : IRequest<PageDto?>;

    public class GetPageBySlugHandler : IRequestHandler<GetPageBySlugQuery, PageDto?>
    {
        private readonly IPageService _pageService;

        public GetPageBySlugHandler(IPageService pageService)
        {
            _pageService = pageService;
        }

        public async Task<PageDto?> Handle(GetPageBySlugQuery request, CancellationToken cancellationToken)
        {
            return await _pageService.GetBySlugAsync(request.Slug);
        }
    }
}
