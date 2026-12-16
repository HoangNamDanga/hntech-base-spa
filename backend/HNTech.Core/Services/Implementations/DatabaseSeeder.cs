using HNTech.Core.Data;
using HNTech.Core.Entities;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.Configuration;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace HNTech.Core.Services.Implementations
{

    public class AdminSettings
    {
        public string Username { get; set; } // Sửa thành Username
        public string Password { get; set; }
        public string FullName { get; set; }
    }


    public class DatabaseSeeder
    {
        public static async Task SeedAsync(ApplicationDbContext context, IConfiguration configuration)
        {
            var adminSettings = configuration.GetSection("AdminSettings").Get<AdminSettings>();

            if (!await context.Users.AnyAsync(u => u.Username == adminSettings.Username))
            {
                // 1. Lấy role Admin từ DB
                var adminRole = await context.Roles.FirstOrDefaultAsync(r => r.Name == "Admin");

                // 2. Tạo User
                var admin = new User
                {
                    Username = adminSettings.Username,
                    PasswordHash = BCrypt.Net.BCrypt.HashPassword(adminSettings.Password)
                };

                // 3. Gán Role vào danh sách Roles của User
                // EF Core sẽ tự hiểu và insert vào bảng UserRoles
                admin.Roles.Add(adminRole);

                context.Users.Add(admin);
                await context.SaveChangesAsync();
            }
        }
    }
}
