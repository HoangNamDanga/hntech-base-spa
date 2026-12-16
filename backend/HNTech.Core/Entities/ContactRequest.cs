using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace HNTech.Core.Entities
{
    // Dùng cho thông tin liên hệ, đặt lịch hẹn & đơn đặt gói từ giỏ hàng
    public class ContactRequest
    {
        public int Id { get; set; }
        public string FullName { get; set; } = string.Empty;
        public string Email { get; set; } = string.Empty;
        public string? Phone { get; set; }
        public string? Subject { get; set; }
        public string Message { get; set; } = string.Empty;

        // Phân loại & dữ liệu đặt hẹn / giỏ hàng
        public string RequestType { get; set; } = "Consultation"; // "Consultation" | "Booking" | "CartOrder"
        public DateTime? PreferredDate { get; set; }
        public string? CartItemsJson { get; set; }
        public decimal? TotalAmount { get; set; }
        public string? AdminNote { get; set; }

        public string TrafficSource { get; set; } = "Website";
        public string? UtmCampaign { get; set; }
        public bool IsProcessed { get; set; } = false;
        public DateTime SubmittedAt { get; set; } = DateTime.UtcNow;
    }
}
