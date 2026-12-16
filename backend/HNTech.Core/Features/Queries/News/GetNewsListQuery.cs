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
    public record GetNewsListQuery(bool? IsActive = null) : IRequest<List<NewsDto>>;

    public class GetNewsListHandler : IRequestHandler<GetNewsListQuery, List<NewsDto>>
    {
        private readonly INewsService _newsService;

        public GetNewsListHandler(INewsService newsService)
        {
            _newsService = newsService;
        }

        public async Task<List<NewsDto>> Handle(GetNewsListQuery request, CancellationToken cancellationToken)
        {
            return await _newsService.GetAllAsync(request.IsActive);
        }
    }
}
