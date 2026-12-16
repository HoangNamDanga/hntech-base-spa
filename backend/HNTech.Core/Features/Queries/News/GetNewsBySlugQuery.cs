using HNTech.Core.DTOs.News;
using HNTech.Core.Services.Interfaces;
using MediatR;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace HNTech.Core.Features.Queries.News
{
    public record GetNewsBySlugQuery(string Slug) : IRequest<NewsDto?>;

    public class GetNewsBySlugHandler : IRequestHandler<GetNewsBySlugQuery, NewsDto?>
    {
        private readonly INewsService _newsService;

        public GetNewsBySlugHandler(INewsService newsService)
        {
            _newsService = newsService;
        }

        public async Task<NewsDto?> Handle(GetNewsBySlugQuery request, CancellationToken cancellationToken)
        {
            return await _newsService.GetBySlugAsync(request.Slug);
        }
    }
}
