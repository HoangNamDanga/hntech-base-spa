using HNTech.Core.DTOs.Users;
using HNTech.Core.Services.Interfaces;
using MediatR;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace HNTech.Core.Features.Command.Users
{

    public record GetAdminUsersQuery(string? Keyword) : IRequest<List<UserAdminDto>>;

    public class GetAdminUsersQueryHandler : IRequestHandler<GetAdminUsersQuery, List<UserAdminDto>>
    {
        private readonly IUserAdminService _userAdminService;

        public GetAdminUsersQueryHandler(IUserAdminService userAdminService)
        {
            _userAdminService = userAdminService;
        }

        public Task<List<UserAdminDto>> Handle(GetAdminUsersQuery request, CancellationToken cancellationToken)
        {
            return _userAdminService.GetAllAsync(request.Keyword, cancellationToken);
        }
    }
}
