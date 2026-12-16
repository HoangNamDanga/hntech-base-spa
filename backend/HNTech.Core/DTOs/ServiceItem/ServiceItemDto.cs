using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace HNTech.Core.DTOs.ServiceItem
{
    public class ServiceItemDto
    {
        public int Id { get; set; }
        public int CategoryId { get; set; }
        public string CategoryTitle { get; set; } = string.Empty;
        public string Title { get; set; } = string.Empty;
        public string Slug { get; set; } = string.Empty;
        public string ItemType { get; set; } = "Service"; // "Service" | "Product"
        public string? ShortDescription { get; set; }
        public string Content { get; set; } = string.Empty;
        public string? ImageUrl { get; set; }
        public decimal? Price { get; set; }
        public decimal? DiscountPrice { get; set; }
        public string? DurationOrUnit { get; set; }
        public bool IsFeatured { get; set; }
        public bool IsActive { get; set; }
        public int DisplayOrder { get; set; }
        public string? MetaTitle { get; set; }
        public string? MetaDescription { get; set; }
    }
}
