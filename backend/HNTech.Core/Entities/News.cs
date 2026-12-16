using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace HNTech.Core.Entities
{
    // Dùng cho tin tức công nghệ, bài viết blog
    public class News : BaseSeoEntity
    {
        public string Content { get; set; } = string.Empty;
        public string? ImageUrl { get; set; } 
    }
}
