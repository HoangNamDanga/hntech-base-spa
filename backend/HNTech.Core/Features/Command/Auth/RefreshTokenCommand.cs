using HNTech.Core.AgencyMaster.API.HNTechEdu.Core.Infrastructure;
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
    public record RefreshTokenCommand(string RefreshToken, string? IpAddress = null)
        : IRequest<TokenResponse>;

    public class RefreshTokenCommandHandler(IAuthService authService)
        : IRequestHandler<RefreshTokenCommand, TokenResponse>
    {
        public async Task<TokenResponse> Handle(
            RefreshTokenCommand request,
            CancellationToken cancellationToken)
        {
            if (string.IsNullOrWhiteSpace(request.RefreshToken))
            {
                throw new BaseException("Refresh token không được để trống.");
            }

            return await authService.RefreshTokenAsync(request.RefreshToken, request.IpAddress);
        }
    }
}
