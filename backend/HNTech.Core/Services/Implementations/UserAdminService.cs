// HNTech.Infrastructure/Services/UserAdminService.cs
using AutoMapper;
using AutoMapper.QueryableExtensions;
using Microsoft.EntityFrameworkCore;

using HNTech.Core.Services.Interfaces;
using HNTech.Core.Data;
using HNTech.Core.DTOs.Users; // Đổi đúng namespace AppDbContext của bạn

namespace HNTech.Infrastructure.Services;
public class UserAdminService : IUserAdminService
{
    private readonly ApplicationDbContext _context;
    private readonly IMapper _mapper;
    private static readonly string[] AllowedRoles = ["Admin", "User"];

    public UserAdminService(ApplicationDbContext context, IMapper mapper)
    {
        _context = context;
        _mapper = mapper;
    }

    public async Task<List<UserAdminDto>> GetAllAsync(string? keyword, CancellationToken ct = default)
    {
        var query = _context.Users
            .AsNoTracking()
            .Include(u => u.Roles)
            .AsQueryable();

        if (!string.IsNullOrWhiteSpace(keyword))
        {
            var kw = keyword.Trim().ToLower();
            query = query.Where(u =>
                u.Username.ToLower().Contains(kw) ||
                u.Email.ToLower().Contains(kw) ||
                (u.PhoneNumber != null && u.PhoneNumber.ToLower().Contains(kw)));
        }

        var items = await query
            .OrderByDescending(u => u.CreatedAt)
            .ProjectTo<UserAdminDto>(_mapper.ConfigurationProvider)
            .ToListAsync(ct);

        return items
            .OrderByDescending(u => u.Role == "Admin")
            .ThenByDescending(u => u.CreatedAt)
            .ToList();
    }

    public async Task<bool> UpdateRoleAsync(int targetUserId, int currentUserId, string newRole, CancellationToken ct = default)
    {
        if (!AllowedRoles.Contains(newRole))
            throw new ArgumentException("Role không hợp lệ (chỉ chấp nhận Admin hoặc User).");

        if (targetUserId == currentUserId && newRole != "Admin")
            throw new InvalidOperationException("Không thể tự gỡ quyền Admin của chính mình.");

        var user = await _context.Users
            .Include(u => u.Roles)
            .FirstOrDefaultAsync(u => u.Id == targetUserId, ct);

        if (user == null) return false;

        var targetRoleEntity = await _context.Roles
            .FirstOrDefaultAsync(r => r.Name == newRole, ct);

        if (targetRoleEntity == null)
            throw new InvalidOperationException($"Không tìm thấy Role '{newRole}' trong hệ thống.");

        user.Roles.Clear();
        user.Roles.Add(targetRoleEntity);

        await _context.SaveChangesAsync(ct);
        return true;
    }

    public async Task<bool> ToggleStatusAsync(int targetUserId, int currentUserId, CancellationToken ct = default)
    {
        if (targetUserId == currentUserId)
            throw new InvalidOperationException("Không thể tự khóa tài khoản đang đăng nhập.");

        var user = await _context.Users.FirstOrDefaultAsync(u => u.Id == targetUserId, ct);
        if (user == null) return false;

        user.IsActive = !user.IsActive;
        await _context.SaveChangesAsync(ct);
        return true;
    }
}