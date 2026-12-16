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
    public record UpdateContactRequestCommand(int Id, UpdateContactRequestDto Request) : IRequest<ContactRequestDto?>;

    public class UpdateContactRequestHandler : IRequestHandler<UpdateContactRequestCommand, ContactRequestDto?>
    {
        private readonly IContractRequestService _service;

        public UpdateContactRequestHandler(IContractRequestService service)
        {
            _service = service;
        }

        public async Task<ContactRequestDto?> Handle(UpdateContactRequestCommand request, CancellationToken cancellationToken)
        {
            return await _service.UpdateAsync(request.Id, request.Request);
        }
    }
}
