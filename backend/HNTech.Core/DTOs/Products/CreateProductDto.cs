using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace HNTech.Core.DTOs.Products
{
    public class CreateProductDto
    {
        public string Title { get; set; } = string.Empty;
        public string? Slug { get; set; }
        public string? Sku { get; set; }
        public string? ShortDescription { get; set; }
        public string? Description { get; set; }

        public decimal Price { get; set; }
        public decimal? CompareAtPrice { get; set; }
        public int StockQuantity { get; set; } = 0;

        public string? ThumbnailUrl { get; set; }
        public bool IsFeatured { get; set; } = false;
        public bool IsActive { get; set; } = true;

        public int CategoryId { get; set; }

        public string? MetaTitle { get; set; }
        public string? MetaDescription { get; set; }
    }
}
