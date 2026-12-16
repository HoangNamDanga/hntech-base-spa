using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace HNTech.Core.DTOs.Users
{
    public class UpdateUserRoleRequest
    {
        public string Role { get; set; } = string.Empty; // "Admin" | "User"
    }
}
