using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace HNTech.Core.DTOs.ContactRequest
{
    public class UpdateContactRequestDto
    {
        public string FullName { get; set; } = string.Empty;
        public string? Email { get; set; }
        public string? Phone { get; set; }
        public string TrafficSource { get; set; } = "Website";
        public string? UtmCampaign { get; set; }
        public string? Subject { get; set; }
        public string Message { get; set; } = string.Empty;

        // Bổ sung cho Spa & xử lý ở Admin
        public string RequestType { get; set; } = "Consultation";
        public DateTime? PreferredDate { get; set; }
        public string? CartItemsJson { get; set; }
        public decimal? TotalAmount { get; set; }
        public string? AdminNote { get; set; }

        public bool IsProcessed { get; set; }
    }
}
