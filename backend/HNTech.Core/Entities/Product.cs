using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace HNTech.Core.Entities
{
    public class Product : BaseSeoEntity
    {
        public string? Sku { get; set; }
        public string? ShortDescription { get; set; }
        public string? Description { get; set; }

        public decimal Price { get; set; }
        public decimal? CompareAtPrice { get; set; }
        public int StockQuantity { get; set; } = 0;

        public string? ThumbnailUrl { get; set; }
        public bool IsFeatured { get; set; } = false;
        public DateTime? UpdatedAt { get; set; }

        public int CategoryId { get; set; }
        public Category Category { get; set; } = null!;

        public ICollection<OrderItem> OrderItems { get; set; } = new List<OrderItem>();
    }
}
