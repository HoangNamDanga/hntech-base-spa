using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace HNTech.Core.Entities
{
    // Dịch vụ liệu trình hoặc Sản phẩm bán kèm của Spa
    public class ServiceItem : BaseSeoEntity
    {
        public int CategoryId { get; set; }
        public Category Category { get; set; } = null!;

        public string ItemType { get; set; } = "Service"; // "Service" (Dịch vụ) | "Product" (Sản phẩm)
        public string? ShortDescription { get; set; }
        public string Content { get; set; } = string.Empty; // Chi tiết quy trình / công dụng
        public string? ImageUrl { get; set; }

        public decimal? Price { get; set; } // Giá gốc (null = hiển thị "Liên hệ")
        public decimal? DiscountPrice { get; set; } // Giá khuyến mãi (nếu có)
        public string? DurationOrUnit { get; set; } // VD: "60 phút", "Liệu trình 5 buổi", "Chai 50ml"

        public bool IsFeatured { get; set; } = false; // Ghim nổi bật ở Trang chủ
        public int DisplayOrder { get; set; } = 0;
    }
}
