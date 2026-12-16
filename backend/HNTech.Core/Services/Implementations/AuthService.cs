using HNTech.Core.AgencyMaster.API.HNTechEdu.Core.Infrastructure;
using HNTech.Core.Data;
using HNTech.Core.Entities;
using HNTech.Core.Services.Interfaces;
using Microsoft.Extensions.Configuration;
using Microsoft.IdentityModel.Tokens;
using System;
using System.Collections.Generic;
using System.IdentityModel.Tokens.Jwt;
using System.Linq;
using System.Security.Claims;
using System.Text;
using System.Threading.Tasks;

using Microsoft.EntityFrameworkCore;
using HNTech.Core.DTOs.Auth;
using System.Security.Cryptography;

namespace HNTech.Core.Services.Implementations
{
    public class AuthService : IAuthService
    {
        private readonly ApplicationDbContext _db;
        private readonly IConfiguration _configuration;

        public AuthService(ApplicationDbContext db, IConfiguration configuration)
        {
            _db = db;
            _configuration = configuration;
        }

        public string GenerateToken(User user)
        {
            // Dùng chuỗi string trực tiếp thay vì ClaimTypes để có tên ngắn gọn
            var claims = new List<Claim>
                {
                    new Claim("sub", user.Id.ToString()), // 'sub' là viết tắt của Subject
                    new Claim("name", user.Username)
                };

            // Gán các Role vào Token với key là "role"
            if (user.Roles != null && user.Roles.Any())
            {
                foreach (var role in user.Roles)
                {
                    claims.Add(new Claim("role", role.Name));
                }
            }

            var key = new SymmetricSecurityKey(Encoding.UTF8.GetBytes(_configuration["Jwt:Key"]));
            var creds = new SigningCredentials(key, SecurityAlgorithms.HmacSha256);

            var token = new JwtSecurityToken(
                issuer: _configuration["Jwt:Issuer"],
                audience: _configuration["Jwt:Audience"],
                claims: claims,
                expires: DateTime.Now.AddHours(3),
                signingCredentials: creds
            );

            return new JwtSecurityTokenHandler().WriteToken(token);
        }

        // Hash mật khẩu khi đăng ký
        public string HashPassword(string password) => BCrypt.Net.BCrypt.HashPassword(password);

        // So sánh mật khẩu người dùng nhập vào với Hash trong DB
        public bool VerifyPassword(string password, string passwordHash) =>
            BCrypt.Net.BCrypt.Verify(password, passwordHash);

        public async Task Register(string username, string password, string? email = null)
        {
            var normalizedUsername = username.Trim();
            var normalizedEmail = string.IsNullOrWhiteSpace(email) ? null : email.Trim();

            if (await _db.Users.AnyAsync(u => u.Username == normalizedUsername))
                throw new BaseException("Tên đăng nhập đã tồn tại.");

            if (normalizedEmail != null && await _db.Users.AnyAsync(u => u.Email == normalizedEmail))
                throw new BaseException("Email đã được sử dụng.");

            var defaultRole = await _db.Roles.FirstOrDefaultAsync(r => r.Name == "User")
                ?? throw new BaseException("Không tìm thấy quyền mặc định User.");

            var user = new User
            {
                Username = normalizedUsername,
                Email = normalizedEmail, // Đổi tên property cho khớp entity User của bạn (vd: EmailAddress)
                PasswordHash = HashPassword(password),
                Roles = new List<Role> { defaultRole }
            };

            _db.Users.Add(user);
            await _db.SaveChangesAsync();
        }


        public async Task<User?> Login(string username, string password)
        {
            var user = await _db.Users
                .Include(u => u.Roles)
                .AsNoTracking()
                .FirstOrDefaultAsync(u => u.Username == username);

            if (user == null || !VerifyPassword(password, user.PasswordHash))
            {
                return null; // Trả về null nếu sai thông tin
            }

            return user;
        }
        public string GenerateRefreshToken()
        {
            var randomBytes = RandomNumberGenerator.GetBytes(64);
            return Convert.ToBase64String(randomBytes);
        }

        public async Task<TokenResponse> IssueTokensAsync(User user, string? ipAddress = null)
        {
            // Đảm bảo đã load Roles nếu gọi từ nơi chưa Include
            if (user.Roles == null || !user.Roles.Any())
            {
                user = await _db.Users
                    .Include(u => u.Roles)
                    .FirstAsync(u => u.Id == user.Id);
            }

            var accessToken = GenerateToken(user);
            var refreshTokenValue = GenerateRefreshToken();

            // Lấy số ngày sống của refresh token từ config, mặc định 7 ngày
            var refreshDays = int.TryParse(_configuration["Jwt:RefreshTokenDays"], out var days)
                ? days
                : 7;

            var expiresAt = DateTime.UtcNow.AddDays(refreshDays);

            var refreshTokenEntity = new RefreshToken
            {
                UserId = user.Id,
                Token = refreshTokenValue,
                ExpiresAt = expiresAt,
                CreatedAt = DateTime.UtcNow,
                CreatedByIp = ipAddress
            };

            _db.RefreshTokens.Add(refreshTokenEntity);
            await _db.SaveChangesAsync();

            return new TokenResponse(accessToken, refreshTokenValue, expiresAt);
        }

        public async Task<TokenResponse> RefreshTokenAsync(string refreshToken, string? ipAddress = null)
        {
            var existingToken = await _db.RefreshTokens
                .Include(rt => rt.User)
                    .ThenInclude(u => u.Roles)
                .FirstOrDefaultAsync(rt => rt.Token == refreshToken);

            if (existingToken is null || !existingToken.IsActive)
            {
                throw new BaseException("Refresh token không hợp lệ hoặc đã hết hạn.");
            }

            var newRefreshTokenValue = GenerateRefreshToken();
            var refreshDays = int.TryParse(_configuration["Jwt:RefreshTokenDays"], out var days)
                ? days
                : 7;

            // Thu hồi token cũ & trỏ sang token mới
            existingToken.RevokedAt = DateTime.UtcNow;
            existingToken.RevokedByIp = ipAddress;
            existingToken.ReplacedByToken = newRefreshTokenValue;

            var newRefreshToken = new RefreshToken
            {
                UserId = existingToken.UserId,
                Token = newRefreshTokenValue,
                ExpiresAt = DateTime.UtcNow.AddDays(refreshDays),
                CreatedAt = DateTime.UtcNow,
                CreatedByIp = ipAddress
            };

            _db.RefreshTokens.Add(newRefreshToken);
            await _db.SaveChangesAsync();

            var newAccessToken = GenerateToken(existingToken.User);
            return new TokenResponse(newAccessToken, newRefreshTokenValue, newRefreshToken.ExpiresAt);
        }

        public async Task RevokeRefreshTokenAsync(string refreshToken, string? ipAddress = null)
        {
            var existingToken = await _db.RefreshTokens
                .FirstOrDefaultAsync(rt => rt.Token == refreshToken);

            if (existingToken is not null && existingToken.IsActive)
            {
                existingToken.RevokedAt = DateTime.UtcNow;
                existingToken.RevokedByIp = ipAddress;
                await _db.SaveChangesAsync();
            }
        }
        public async Task Logout(string token)
        {
            // Ở đây bạn có thể lưu token vào Redis với TTL (Time-to-live) 
            // tương ứng với thời gian hết hạn của token đó để block nó lại.
            // Nếu chỉ cần xóa ở Client, bạn có thể để trống hoặc log hành động này.
            await Task.CompletedTask;
        }

        public async Task ChangePasswordAsync(int userId, string newPassword, string? currentPassword = null)
        {
            if (string.IsNullOrWhiteSpace(newPassword) || newPassword.Trim().Length < 6)
            {
                throw new BaseException("Mật khẩu mới phải có ít nhất 6 ký tự.");
            }

            var user = await _db.Users.FirstOrDefaultAsync(u => u.Id == userId);
            if (user == null)
            {
                throw new BaseException("Không tìm thấy tài khoản.");
            }

            // Nếu có truyền mật khẩu hiện tại thì bắt buộc xác thực
            if (currentPassword is not null)
            {
                if (string.IsNullOrWhiteSpace(currentPassword) || !VerifyPassword(currentPassword, user.PasswordHash))
                {
                    throw new BaseException("Mật khẩu hiện tại không chính xác.");
                }
            }

            user.PasswordHash = HashPassword(newPassword.Trim());
            await _db.SaveChangesAsync();
        }

        public async Task UpdateUserRoleAsync(int targetUserId, string roleName, int? actorUserId = null)
        {
            var normalizedRoleName = roleName?.Trim();
            if (string.IsNullOrWhiteSpace(normalizedRoleName))
            {
                throw new BaseException("Vai trò không được để trống.");
            }

            var targetRole = await _db.Roles
                .FirstOrDefaultAsync(r => r.Name.ToLower() == normalizedRoleName.ToLower());

            if (targetRole == null)
            {
                throw new BaseException($"Không tìm thấy quyền '{normalizedRoleName}'.");
            }

            var user = await _db.Users
                .Include(u => u.Roles)
                .FirstOrDefaultAsync(u => u.Id == targetUserId);

            if (user == null)
            {
                throw new BaseException("Không tìm thấy tài khoản.");
            }

            var isCurrentlyAdmin = user.Roles != null &&
                user.Roles.Any(r => string.Equals(r.Name, "Admin", StringComparison.OrdinalIgnoreCase));

            var isAssigningAdmin = string.Equals(targetRole.Name, "Admin", StringComparison.OrdinalIgnoreCase);

            if (actorUserId.HasValue && actorUserId.Value == targetUserId && isCurrentlyAdmin && !isAssigningAdmin)
            {
                throw new BaseException("Không thể tự hạ quyền Admin của chính mình.");
            }

            user.Roles ??= new List<Role>();
            user.Roles.Clear();
            user.Roles.Add(targetRole);

            await _db.SaveChangesAsync();
        }

        public async Task ResetPasswordByAdminAsync(int targetUserId, string newPassword)
        {
            await ChangePasswordAsync(targetUserId, newPassword, currentPassword: null);
        }
    }
}
