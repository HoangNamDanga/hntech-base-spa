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
    public record UpdateNewsCommand(int Id, UpdateNewsDto Request) : IRequest<NewsDto?>;

    public class UpdateNewsHandler : IRequestHandler<UpdateNewsCommand, NewsDto?>
    {
        private readonly INewsService _newsService;

        public UpdateNewsHandler(INewsService newsService)
        {
            _newsService = newsService;
        }

        public async Task<NewsDto?> Handle(UpdateNewsCommand request, CancellationToken cancellationToken)
        {
            return await _newsService.UpdateAsync(request.Id, request.Request);
        }
    }
}
