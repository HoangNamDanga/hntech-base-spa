using HNTech.Core.DTOs.Auth;
using HNTech.Core.Features.Command.Auth;
using HNTech.Core.Features.Command.Login;
using HNTech.Core.Features.Command.Logout;
using HNTech.Core.Features.Command.Users;
using MediatR;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace HNTech.Core.Api.Controllers;

[Route("api/[controller]")]
[ApiController]

public class AuthController(IMediator mediator) : ControllerBase
{
    private readonly IMediator _mediator = mediator;

    [HttpPost("login")]
    public async Task<IActionResult> Login([FromBody] LoginRequest request)
    {
        // Gửi command Login qua MediatR, hệ thống sẽ tự chạy qua Pipeline -> Validator -> Handler
        var result = await _mediator.Send(new LoginCommand(request));
        return Ok(result);
    }

    [HttpPost("refresh")]
    public async Task<IActionResult> Refresh([FromBody] RefreshTokenRequest request)
    {
        var ipAddress = HttpContext.Connection.RemoteIpAddress?.ToString();
        var result = await _mediator.Send(new RefreshTokenCommand(request.RefreshToken, ipAddress));
        return Ok(result);
    }

    [HttpPost("register")]
    public async Task<IActionResult> Register([FromBody] RegisterRequest request)
    {
        // Gửi command Register
        await _mediator.Send(new RegisterCommand(request));

        // Trả về 201 Created nếu đăng ký thành công
        return Ok(new { Message = "Đăng ký tài khoản thành công." });
    }



    [HttpPost("logout")]
    [Authorize] // Chỉ người đã đăng nhập mới có thể logout
    public async Task<IActionResult> Logout()
    {
        // Lấy token từ header Authorization
        var token = Request.Headers["Authorization"].ToString().Replace("Bearer ", "");

        if (string.IsNullOrEmpty(token))
            return BadRequest("Không tìm thấy token.");

        await _mediator.Send(new LogoutCommand(token));

        return Ok(new { Message = "Đăng xuất thành công." });
    }


}