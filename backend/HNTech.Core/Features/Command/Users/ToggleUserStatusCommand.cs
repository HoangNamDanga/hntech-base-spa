using HNTech.Core.Services.Interfaces;
using MediatR;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace HNTech.Core.Features.Command.Users
{
    public record ToggleUserStatusCommand(int TargetUserId, int CurrentUserId) : IRequest<bool>;

    public class ToggleUserStatusCommandHandler : IRequestHandler<ToggleUserStatusCommand, bool>
    {
        private readonly IUserAdminService _userAdminService;

        public ToggleUserStatusCommandHandler(IUserAdminService userAdminService)
        {
            _userAdminService = userAdminService;
        }

        public Task<bool> Handle(ToggleUserStatusCommand request, CancellationToken cancellationToken)
        {
            return _userAdminService.ToggleStatusAsync(
                request.TargetUserId,
                request.CurrentUserId,
                cancellationToken);
        }
    }
}
