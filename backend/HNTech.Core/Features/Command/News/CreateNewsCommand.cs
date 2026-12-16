using HNTech.Core.DTOs.News;
using HNTech.Core.Services.Interfaces;
using MediatR;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace HNTech.Core.Features.Command.News
{
    public record CreateNewsCommand(CreateNewsDto Request) : IRequest<NewsDto>;

    public class CreateNewsHandler : IRequestHandler<CreateNewsCommand, NewsDto>
    {
        private readonly INewsService _newsService;

        public CreateNewsHandler(INewsService newsService)
        {
            _newsService = newsService;
        }

        public async Task<NewsDto> Handle(CreateNewsCommand request, CancellationToken cancellationToken)
        {
            return await _newsService.CreateAsync(request.Request);
        }
    }
}
