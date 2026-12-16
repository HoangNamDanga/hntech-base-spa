using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace HNTech.Core.DTOs.ContactRequest
{
    public class ContactRequestDto
    {
        public int Id { get; set; }
        public string FullName { get; set; } = string.Empty;
        public string? Email { get; set; }
        public string? Phone { get; set; }
        public string? Subject { get; set; }
        public string? TrafficSource { get; set; }
        public string? UtmCampaign { get; set; }
        public string Message { get; set; } = string.Empty;
        public bool IsProcessed { get; set; }
        public DateTime SubmittedAt { get; set; }
    }
}
