using HNTech.Core.DTOs.ContactRequest;
using HNTech.Core.Services.Interfaces;
using MediatR;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace HNTech.Core.Features.Queries.ContactRequest
{
    public record GetContactRequestByIdQuery(int Id) : IRequest<ContactRequestDto?>;

    public class GetContactRequestByIdHandler : IRequestHandler<GetContactRequestByIdQuery, ContactRequestDto?>
    {
        private readonly IContractRequestService _service;

        public GetContactRequestByIdHandler(IContractRequestService service)
        {
            _service = service;
        }

        public async Task<ContactRequestDto?> Handle(GetContactRequestByIdQuery request, CancellationToken cancellationToken)
        {
            return await _service.GetByIdAsync(request.Id);
        }
    }
}
