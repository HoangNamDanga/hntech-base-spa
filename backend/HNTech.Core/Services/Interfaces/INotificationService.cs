using System.Collections.Generic;
using System.Threading;
using System.Threading.Tasks;
using HNTech.Core.DTOs.Notifications;

namespace HNTech.Core.Services.Interfaces
{
    public interface INotificationService
    {
        Task<List<NotificationDto>> GetAllAsync(
            bool? unreadOnly = null,
            int take = 30,
            CancellationToken cancellationToken = default);

        Task<NotificationDto?> GetByIdAsync(
            int id,
            CancellationToken cancellationToken = default);

        Task<NotificationDto> CreateAsync(
            CreateNotificationDto dto,
            CancellationToken cancellationToken = default);

        Task<bool> MarkAsReadAsync(
            int id,
            CancellationToken cancellationToken = default);

        Task<int> MarkAllAsReadAsync(
            CancellationToken cancellationToken = default);

        Task<bool> DeleteAsync(
            int id,
            CancellationToken cancellationToken = default);
    }
}
