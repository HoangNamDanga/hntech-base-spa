using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace HNTech.Core.DTOs.ContactRequest
{
    public class CreateContactRequestDto
    {
        public string FullName { get; set; } = string.Empty;
        public string? Email { get; set; }
        public string? Phone { get; set; }
        public string? Subject { get; set; }
        public string? TrafficSource { get; set; }
        public string? UtmCampaign { get; set; }
        public string Message { get; set; } = string.Empty;

        // Bổ sung cho Spa (Đặt lịch & Giỏ hàng)
        public string RequestType { get; set; } = "Consultation"; // "Consultation" | "Booking" | "CartOrder"
        public DateTime? PreferredDate { get; set; }
        public string? CartItemsJson { get; set; }
        public decimal? TotalAmount { get; set; }
    }
}
