using HNTech.Core.DTOs.ContactRequest;
using HNTech.Core.Services.Interfaces;
using MediatR;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace HNTech.Core.Features.Command.ContactRequest
{
    public record CreateContactRequestCommand(CreateContactRequestDto Request) : IRequest<ContactRequestDto>;

    public class CreateContactRequestHandler : IRequestHandler<CreateContactRequestCommand, ContactRequestDto>
    {
        private readonly IContractRequestService _service;

        public CreateContactRequestHandler(IContractRequestService service)
        {
            _service = service;
        }

        public async Task<ContactRequestDto> Handle(CreateContactRequestCommand request, CancellationToken cancellationToken)
        {
            return await _service.CreateAsync(request.Request);
        }
    }
}
