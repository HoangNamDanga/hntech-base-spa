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
    public record GetNewsByIdQuery(int Id) : IRequest<NewsDto?>;

    public class GetNewsByIdHandler : IRequestHandler<GetNewsByIdQuery, NewsDto?>
    {
        private readonly INewsService _newsService;

        public GetNewsByIdHandler(INewsService newsService)
        {
            _newsService = newsService;
        }

        public async Task<NewsDto?> Handle(GetNewsByIdQuery request, CancellationToken cancellationToken)
        {
            return await _newsService.GetByIdAsync(request.Id);
        }
    }
}
