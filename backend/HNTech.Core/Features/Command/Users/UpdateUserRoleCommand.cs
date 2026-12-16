using HNTech.Core.Services.Interfaces;
using MediatR;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace HNTech.Core.Features.Command.Users
{
    public record UpdateUserRoleCommand(int TargetUserId, int CurrentUserId, string Role) : IRequest<bool>;

    public class UpdateUserRoleCommandHandler : IRequestHandler<UpdateUserRoleCommand, bool>
    {
        private readonly IUserAdminService _userAdminService;

        public UpdateUserRoleCommandHandler(IUserAdminService userAdminService)
        {
            _userAdminService = userAdminService;
        }

        public Task<bool> Handle(UpdateUserRoleCommand request, CancellationToken cancellationToken)
        {
            return _userAdminService.UpdateRoleAsync(
                request.TargetUserId,
                request.CurrentUserId,
                request.Role,
                cancellationToken);
        }
    }
}
