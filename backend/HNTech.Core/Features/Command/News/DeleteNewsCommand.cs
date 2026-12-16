using HNTech.Core.Services.Interfaces;
using MediatR;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace HNTech.Core.Features.Command.News
{
    public record DeleteNewsCommand(int Id) : IRequest<bool>;

    public class DeleteNewsHandler : IRequestHandler<DeleteNewsCommand, bool>
    {
        private readonly INewsService _newsService;

        public DeleteNewsHandler(INewsService newsService)
        {
            _newsService = newsService;
        }

        public async Task<bool> Handle(DeleteNewsCommand request, CancellationToken cancellationToken)
        {
            return await _newsService.DeleteAsync(request.Id);
        }
    }
}
