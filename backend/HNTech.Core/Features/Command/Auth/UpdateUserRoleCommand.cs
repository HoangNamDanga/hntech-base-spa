using HNTech.Core.Services.Interfaces;
using MediatR;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace HNTech.Core.Features.Command.Auth
{
    public record UpdateUserRoleCommand(
        int TargetUserId,
        string Role,
        int? ActorUserId
    ) : IRequest;

    public class UpdateUserRoleCommandHandler(IAuthService authService)
        : IRequestHandler<UpdateUserRoleCommand>
    {
        public async Task Handle(UpdateUserRoleCommand request, CancellationToken cancellationToken)
        {
            await authService.UpdateUserRoleAsync(request.TargetUserId, request.Role, request.ActorUserId);
        }
    }
}
