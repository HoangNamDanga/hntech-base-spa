using HNTech.Core.DTOs.Users;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace HNTech.Core.Services.Interfaces
{
    public interface IUserAdminService
    {
        Task<List<UserAdminDto>> GetAllAsync(string? keyword, CancellationToken ct = default);
        Task<bool> UpdateRoleAsync(int targetUserId, int currentUserId, string newRole, CancellationToken ct = default);
        Task<bool> ToggleStatusAsync(int targetUserId, int currentUserId, CancellationToken ct = default);
    }
}
