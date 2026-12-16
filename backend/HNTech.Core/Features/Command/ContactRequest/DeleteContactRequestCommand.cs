using HNTech.Core.Services.Interfaces;
using MediatR;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace HNTech.Core.Features.Command.ContactRequest
{
    public record DeleteContactRequestCommand(int Id) : IRequest<bool>;

    public class DeleteContactRequestHandler : IRequestHandler<DeleteContactRequestCommand, bool>
    {
        private readonly IContractRequestService _service;

        public DeleteContactRequestHandler(IContractRequestService service)
        {
            _service = service;
        }

        public async Task<bool> Handle(DeleteContactRequestCommand request, CancellationToken cancellationToken)
        {
            return await _service.DeleteAsync(request.Id);
        }
    }
}
