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
    public record GetPageByIdQuery(int Id) : IRequest<PageDto?>;

    public class GetPageByIdHandler : IRequestHandler<GetPageByIdQuery, PageDto?>
    {
        private readonly IPageService _pageService;

        public GetPageByIdHandler(IPageService pageService)
        {
            _pageService = pageService;
        }

        public async Task<PageDto?> Handle(GetPageByIdQuery request, CancellationToken cancellationToken)
        {
            return await _pageService.GetByIdAsync(request.Id);
        }
    }
}
