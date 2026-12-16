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
    public record GetPagesQuery(bool? IsActive = null) : IRequest<List<PageDto>>;

    public class GetPagesHandler : IRequestHandler<GetPagesQuery, List<PageDto>>
    {
        private readonly IPageService _pageService;

        public GetPagesHandler(IPageService pageService)
        {
            _pageService = pageService;
        }

        public async Task<List<PageDto>> Handle(GetPagesQuery request, CancellationToken cancellationToken)
        {
            return await _pageService.GetAllAsync(request.IsActive);
        }
    }
}
