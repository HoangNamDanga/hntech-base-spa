using HNTech.Core.DTOs.Notifications;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace HNTech.Core.Services.Interfaces
{
    public interface INotificationRealtimePublisher
    {
        Task PublishCreatedAsync(
            NotificationDto notification,
            CancellationToken cancellationToken = default);
    }
}
