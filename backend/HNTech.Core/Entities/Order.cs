using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace HNTech.Core.Entities
{
    public enum OrderStatus
    {
        Pending = 0,     // Chờ xác nhận
        Confirmed = 1,   // Đã xác nhận
        Shipping = 2,    // Đang giao hàng
        Completed = 3,   // Hoàn thành
        Cancelled = 4    // Đã hủy
    }

    public enum PaymentStatus
    {
        Unpaid = 0,      // Chưa thanh toán
        Paid = 1,        // Đã thanh toán
        Refunded = 2     // Đã hoàn tiền
    }

    public class Order
    {
        public int Id { get; set; }
        public string OrderCode { get; set; } = string.Empty; // VD: ORD-20261203-001

        public int? UserId { get; set; }
        public User? User { get; set; }

        public string CustomerName { get; set; } = string.Empty;
        public string CustomerPhone { get; set; } = string.Empty;
        public string? CustomerEmail { get; set; }
        public string ShippingAddress { get; set; } = string.Empty;
        public string? Note { get; set; }

        public decimal SubTotal { get; set; }
        public decimal ShippingFee { get; set; } = 0;
        public decimal DiscountAmount { get; set; } = 0;
        public decimal TotalAmount { get; set; }

        public OrderStatus Status { get; set; } = OrderStatus.Pending;
        public PaymentStatus PaymentStatus { get; set; } = PaymentStatus.Unpaid;
        public string? PaymentMethod { get; set; }

        public DateTime CreatedAt { get; set; } = DateTime.UtcNow;
        public DateTime? UpdatedAt { get; set; }

        public ICollection<OrderItem> Items { get; set; } = new List<OrderItem>();
    }
}
