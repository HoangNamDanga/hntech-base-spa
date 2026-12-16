using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace HNTech.Core.DTOs.Auth
{
    public class ChangePasswordRequest
    {
        public string? CurrentPassword { get; set; }
        public string NewPassword { get; set; } = string.Empty;
        // Dùng khi Admin đổi mật khẩu cho tài khoản khác từ màn UsersManager
        public int? TargetUserId { get; set; }
    }
}
