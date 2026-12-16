using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace HNTech.Core.Entities
{
    public abstract class BaseSeoEntity
    {
        public int Id { get; set; }
        public string Title { get; set; }
        public string Slug { get; set; } // Dùng cho URL: /dich-vu/thiet-ke-web
        public string? MetaTitle { get; set; }
        public string? MetaDescription { get; set; }
        public DateTime CreatedAt { get; set; } = DateTime.UtcNow;
        public bool IsActive { get; set; } = true;
    }
}
