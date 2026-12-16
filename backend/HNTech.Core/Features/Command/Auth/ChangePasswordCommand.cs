using HNTech.Core.AgencyMaster.API.HNTechEdu.Core.Infrastructure;
using HNTech.Core.Services.Interfaces;
using MediatR;
using Microsoft.EntityFrameworkCore;
using HNTech.Core.Data;

namespace HNTech.Core.Features.Command.Auth;

public record ChangePasswordCommand(
    int TargetUserId,
    string NewPassword,
    string? CurrentPassword,
    int ActorUserId
) : IRequest;

public class ChangePasswordCommandHandler(
    IAuthService authService,
    ApplicationDbContext db
) : IRequestHandler<ChangePasswordCommand>
{
    public async Task Handle(ChangePasswordCommand request, CancellationToken cancellationToken)
    {
        var actor = await db.Users
            .Include(u => u.Roles)
            .AsNoTracking()
            .FirstOrDefaultAsync(u => u.Id == request.ActorUserId, cancellationToken)
            ?? throw new BaseException("Không tìm thấy tài khoản thực hiện.");

        var isAdmin = actor.Roles?.Any(r =>
            string.Equals(r.Name, "Admin", StringComparison.OrdinalIgnoreCase)) == true;

        var isChangingOtherUser = request.TargetUserId != request.ActorUserId;

        if (isChangingOtherUser && !isAdmin)
            throw new BaseException("Bạn không có quyền đổi mật khẩu cho tài khoản khác.");

        if (isAdmin)
        {
            // Nếu Admin tự đổi cho chính mình và có nhập CurrentPassword thì xác thực mật khẩu cũ
            if (!isChangingOtherUser && !string.IsNullOrWhiteSpace(request.CurrentPassword))
            {
                await authService.ChangePasswordAsync(
                    userId: request.ActorUserId,
                    newPassword: request.NewPassword,
                    currentPassword: request.CurrentPassword
                );
                return;
            }

            // Admin đổi cho user khác hoặc tự đổi qua modal quản trị (không bắt buộc mật khẩu cũ)
            await authService.ResetPasswordByAdminAsync(request.TargetUserId, request.NewPassword);
            return;
        }

        // User thường tự đổi mật khẩu: bắt buộc mật khẩu hiện tại
        if (string.IsNullOrWhiteSpace(request.CurrentPassword))
            throw new BaseException("Vui lòng nhập mật khẩu hiện tại.");

        await authService.ChangePasswordAsync(
            userId: request.ActorUserId,
            newPassword: request.NewPassword,
            currentPassword: request.CurrentPassword
        );
    }
}
