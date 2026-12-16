using HNTech.Core.DTOs.Auth;
using HNTech.Core.Entities;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace HNTech.Core.Services.Interfaces
{
    public interface IAuthService
    {
        string GenerateToken(User user);
        bool VerifyPassword(string password, string passwordHash);
        string HashPassword(string password);
        Task Register(string username, string password, string? email = null);

        Task<User?> Login(string username, string password);

        Task Logout(string token);

        Task<TokenResponse> IssueTokensAsync(User user, string? ipAddress = null);
        Task<TokenResponse> RefreshTokenAsync(string refreshToken, string? ipAddress = null);
        Task RevokeRefreshTokenAsync(string refreshToken, string? ipAddress = null);

        // Đổi mật khẩu (user tự đổi hoặc admin đổi cho tài khoản)
        Task ChangePasswordAsync(int userId, string currentPassword, string newPassword);
        Task ResetPasswordByAdminAsync(int targetUserId, string newPassword);

        // Phân quyền tài khoản (ví dụ: "User", "Admin")
        Task UpdateUserRoleAsync(int targetUserId, string role, int? actorUserId = null);
    }
}
