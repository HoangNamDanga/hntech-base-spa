using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace HNTech.Core.DTOs.Auth
{
    public record RegisterRequest(string Username, string Password, string ConfirmPassword, string? Email = null);
}
