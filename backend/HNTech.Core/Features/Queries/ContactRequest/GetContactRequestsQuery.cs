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
    public record GetContactRequestsQuery(bool? IsProcessed = null) : IRequest<List<ContactRequestDto>>;

    public class GetContactRequestsHandler : IRequestHandler<GetContactRequestsQuery, List<ContactRequestDto>>
    {
        private readonly IContractRequestService _service;

        public GetContactRequestsHandler(IContractRequestService service)
        {
            _service = service;
        }

        public async Task<List<ContactRequestDto>> Handle(GetContactRequestsQuery request, CancellationToken cancellationToken)
        {
            return await _service.GetAllAsync(request.IsProcessed);
        }
    }
}
