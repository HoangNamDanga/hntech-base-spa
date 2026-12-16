using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace HNTech.Core.Entities
{
    public class Category : BaseSeoEntity
    {
        public string? Description { get; set; }
        public string? ImageUrl { get; set; }
        public string CategoryType { get; set; } = "Service"; // "Service" | "Product" | "All"
        public int DisplayOrder { get; set; } = 0;

        public ICollection<ServiceItem> ServiceItems { get; set; } = new List<ServiceItem>();
        // Quan hệ 1-nhiều với Product
        public ICollection<Product> Products { get; set; } = new List<Product>();
    }
}
