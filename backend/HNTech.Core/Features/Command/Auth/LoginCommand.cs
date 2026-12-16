using HNTech.Core.AgencyMaster.API.HNTechEdu.Core.Infrastructure;
using HNTech.Core.Data;
using HNTech.Core.DTOs.Auth;
using HNTech.Core.Services.Interfaces;
using MediatR;
using Microsoft.EntityFrameworkCore;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;
using static Microsoft.EntityFrameworkCore.DbLoggerCategory.Database;

namespace HNTech.Core.Features.Command.Login
{
    public record LoginCommand(LoginRequest Request) : IRequest<AuthResponse>;

    public class LoginHandler : IRequestHandler<LoginCommand, AuthResponse>
    {
        private readonly IAuthService _authService;

        public LoginHandler(IAuthService authService)
        {
            _authService = authService;
        }

        public async Task<AuthResponse> Handle(LoginCommand command, CancellationToken ct)
        {
            // Gọi Service thực hiện logic
            var user = await _authService.Login(command.Request.Username, command.Request.Password);

            // Nếu Service trả về null, Handler ném Exception
            if (user == null)
                throw new BaseException("Tên đăng nhập hoặc mật khẩu không chính xác.");

            var token = _authService.GenerateToken(user);
            return new AuthResponse(token, user.Username);
        }
    }
}
