using HNTech.Core.DTOs.Auth;
using HNTech.Core.Services.Interfaces;
using MediatR;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace HNTech.Core.Features.Command.Auth
{
    public record RegisterCommand(RegisterRequest Request) : IRequest<Unit>;

    public class RegisterHandler : IRequestHandler<RegisterCommand, Unit>
    {
        private readonly IAuthService _authService;

        public RegisterHandler(IAuthService authService) => _authService = authService;

        public async Task<Unit> Handle(RegisterCommand command, CancellationToken ct)
        {
            await _authService.Register(
                command.Request.Username,
                command.Request.Password,
                command.Request.Email
            );
            return Unit.Value; // Unit là kiểu trả về "void" của MediatR
        }
    }
}
