using HNTech.Core.Api.Hubs;
using HNTech.Core.DTOs.Notifications;
using HNTech.Core.Services.Interfaces;
using Microsoft.AspNetCore.SignalR;

namespace HNTech.Core.Api.Services
{
    public class SignalRNotificationPublisher : INotificationRealtimePublisher
    {
        private readonly IHubContext<NotificationHub> _hubContext;

        public SignalRNotificationPublisher(IHubContext<NotificationHub> hubContext)
        {
            _hubContext = hubContext;
        }

        public async Task PublishCreatedAsync(
            NotificationDto notification,
            CancellationToken cancellationToken = default)
        {
            var groupName = string.Equals(notification.Audience, "Admin", StringComparison.OrdinalIgnoreCase)
                || string.IsNullOrWhiteSpace(notification.Audience)
                ? "Admins"
                : notification.Audience.Trim();

            await _hubContext.Clients
                .Group(groupName)
                .SendAsync("NotificationCreated", notification, cancellationToken);
        }
    }
}
