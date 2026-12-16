using HNTech.Core.Services.Interfaces;
using MediatR;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace HNTech.Core.Features.Command.Page
{
    public record DeletePageCommand(int Id) : IRequest<bool>;

    public class DeletePageHandler : IRequestHandler<DeletePageCommand, bool>
    {
        private readonly IPageService _pageService;

        public DeletePageHandler(IPageService pageService)
        {
            _pageService = pageService;
        }

        public async Task<bool> Handle(DeletePageCommand request, CancellationToken cancellationToken)
        {
            return await _pageService.DeleteAsync(request.Id);
        }
    }
}
