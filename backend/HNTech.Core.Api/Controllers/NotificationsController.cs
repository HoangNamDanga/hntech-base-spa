using System.Collections.Generic;
using System.Threading;
using System.Threading.Tasks;
using HNTech.Core.DTOs.Notifications;
using HNTech.Core.Services.Interfaces;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace HNTech.Core.Api.Controllers
{
    [ApiController]
    [Route("api/[controller]")]
    [Authorize(Roles = "Admin")]
    public class NotificationsController : ControllerBase
    {
        private readonly INotificationService _notificationService;

        public NotificationsController(INotificationService notificationService)
        {
            _notificationService = notificationService;
        }

        [HttpGet]
        public async Task<ActionResult<object>> GetAll(
            [FromQuery] bool? unreadOnly = null,
            [FromQuery] int take = 30,
            CancellationToken cancellationToken = default)
        {
            List<NotificationDto> items = await _notificationService.GetAllAsync(
                unreadOnly,
                take,
                cancellationToken);

            return Ok(new { items });
        }

        [HttpGet("{id:int}")]
        public async Task<ActionResult<NotificationDto>> GetById(
            int id,
            CancellationToken cancellationToken = default)
        {
            var item = await _notificationService.GetByIdAsync(id, cancellationToken);
            return item == null ? NotFound() : Ok(item);
        }

        [HttpPost("{id:int}/read")]
        public async Task<IActionResult> MarkAsRead(
            int id,
            CancellationToken cancellationToken = default)
        {
            var updated = await _notificationService.MarkAsReadAsync(id, cancellationToken);
            return updated ? NoContent() : NotFound();
        }

        [HttpPost("read-all")]
        public async Task<IActionResult> MarkAllAsRead(CancellationToken cancellationToken = default)
        {
            var affected = await _notificationService.MarkAllAsReadAsync(cancellationToken);
            return Ok(new { affected });
        }

        [HttpDelete("{id:int}")]
        public async Task<IActionResult> Delete(
            int id,
            CancellationToken cancellationToken = default)
        {
            var deleted = await _notificationService.DeleteAsync(id, cancellationToken);
            return deleted ? NoContent() : NotFound();
        }
    }
}
