using HNTech.Core.Services.Interfaces;
using MediatR;

namespace HNTech.Core.Features.Command.Logout
{
    public record LogoutCommand(string Token) : IRequest<Unit>;

    public class LogoutHandler : IRequestHandler<LogoutCommand, Unit>
    {
        private readonly IAuthService _authService;

        public LogoutHandler(IAuthService authService)
        {
            _authService = authService;
        }

        public async Task<Unit> Handle(LogoutCommand command, CancellationToken ct)
        {
            // Nếu bạn có cơ chế Blacklist token ở Redis, hãy gọi ở đây
            await _authService.Logout(command.Token);
            return Unit.Value;
        }
    }
}