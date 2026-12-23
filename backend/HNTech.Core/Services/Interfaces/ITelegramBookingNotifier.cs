using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace HNTech.Core.Services.Interfaces
{
    public record ContactAlertMessage(
        int RequestId,
        string ServiceOrSubject,
        string Email,
        string Note,
        DateTime SubmittedAtVn,
        string SourceLabel,
        string CustomerName,
        string PhoneNumber
    );

    public sealed record BookingAlertMessage(
    long BookingId,
    string RouteTitle,
    string PickupPoint,
    string DropoffPoint,
    DateTime DepartDate,
    string DepartTime,
    int SeatCount,
    string SeatOption,
    string CustomerName,
    string PhoneNumber
);
    public record OrderAlertMessage(
    int OrderId,
    string OrderCode,
    string CustomerName,
    string PhoneNumber,
    string Email,
    string ShippingAddress,
    string PaymentMethod,
    decimal TotalAmount,
    int ItemCount,
    string ItemsSummary,
    DateTime CreatedAtVn,
    string? Note
);

    public interface ITelegramBookingNotifier
    {
        Task SendBookingAlertAsync(BookingAlertMessage message, CancellationToken ct = default);
        Task SendContactAlertAsync(ContactAlertMessage message, CancellationToken ct = default);
        Task SendOrderAlertAsync(OrderAlertMessage message, CancellationToken ct = default);
    }
}
