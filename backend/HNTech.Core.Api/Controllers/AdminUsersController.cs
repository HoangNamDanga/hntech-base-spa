// HNTech.API/Controllers/AdminUsersController.cs
using System.Security.Claims;
using MediatR;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using HNTech.Core.Features.Command.Users;
using HNTech.Core.DTOs.Auth;
using HNTech.Core.Features.Command.Auth;

namespace HNTech.API.Controllers;

[ApiController]
[Route("api/admin/users")]
[Authorize(Roles = "Admin")]
public class AdminUsersController : ControllerBase
{
    private readonly IMediator _mediator;

    public AdminUsersController(IMediator mediator)
    {
        _mediator = mediator;
    }

    public record UpdateRoleBody(string Role);

    private int GetCurrentUserId()
    {
        var claim = User.FindFirstValue(ClaimTypes.NameIdentifier) ?? User.FindFirstValue("sub");
        return int.TryParse(claim, out var id) ? id : 0;
    }

    [HttpGet]
    public async Task<IActionResult> GetAll([FromQuery] string? keyword, CancellationToken ct)
    {
        var result = await _mediator.Send(new GetAdminUsersQuery(keyword), ct);
        return Ok(result);
    }

    [HttpPatch("{id:int}/role")]
    [HttpPut("{id:int}/role")]
    public async Task<IActionResult> UpdateRole(int id, [FromBody] UpdateRoleBody body, CancellationToken ct)
    {
        try
        {
            var actorId = GetCurrentUserId();
            await _mediator.Send(
                new Core.Features.Command.Auth.UpdateUserRoleCommand(
                    TargetUserId: id,
                    Role: body.Role,
                    ActorUserId: actorId > 0 ? actorId : null
                ),
                ct
            );

            return Ok(new { message = "Cập nhật quyền thành công." });
        }
        catch (Exception ex) when (ex is ArgumentException or InvalidOperationException)
        {
            return BadRequest(new { message = ex.Message });
        }
    }

    [HttpPost("change-password")]
    public async Task<IActionResult> ChangePassword([FromBody] ChangePasswordRequest request, CancellationToken ct)
    {
        var currentUserId = GetCurrentUserId();
        if (currentUserId <= 0)
            return Unauthorized("Không xác định được người dùng từ token.");

        await _mediator.Send(
            new ChangePasswordCommand(
                TargetUserId: request.TargetUserId ?? currentUserId,
                NewPassword: request.NewPassword,
                CurrentPassword: request.CurrentPassword,
                ActorUserId: currentUserId
            ),
            ct
        );

        return Ok(new { message = "Đổi mật khẩu thành công." });
    }

    [HttpPatch("{id:int}/toggle-status")]
    public async Task<IActionResult> ToggleStatus(int id, CancellationToken ct)
    {
        try
        {
            var updated = await _mediator.Send(
                new ToggleUserStatusCommand(id, GetCurrentUserId()), ct);

            if (!updated) return NotFound(new { message = "Không tìm thấy tài khoản." });
            return Ok(new { message = "Cập nhật trạng thái thành công." });
        }
        catch (InvalidOperationException ex)
        {
            return BadRequest(new { message = ex.Message });
        }
    }
}
