using HNTech.Core.AgencyMaster.API.HNTechEdu.Core.Infrastructure;
using Microsoft.AspNetCore.Http;
using Microsoft.Extensions.Hosting;
using System;
using System.Linq;
using System.Net;
using System.Text.Encodings.Web; // Thêm thư viện này
using System.Text.Json;
using System.Text.Unicode; // Thêm thư viện này
using System.Threading.Tasks;

namespace HNTech.Core.Exceptions
{
    public class GlobalExceptionMiddleware
    {
        private readonly RequestDelegate _next;
        private readonly IHostEnvironment _env;

        public GlobalExceptionMiddleware(RequestDelegate next, IHostEnvironment env)
        {
            _next = next;
            _env = env;
        }

        public async Task InvokeAsync(HttpContext context)
        {
            try
            {
                await _next(context);
            }
            catch (Exception ex)
            {
                await HandleExceptionAsync(context, ex);
            }
        }

        private Task HandleExceptionAsync(HttpContext context, Exception exception)
        {
            context.Response.ContentType = "application/json";

            var statusCode = HttpStatusCode.InternalServerError;
            object response;

            if (exception is FluentValidation.ValidationException valEx)
            {
                statusCode = HttpStatusCode.BadRequest;
                response = new
                {
                    Success = false,
                    Message = "Dữ liệu không hợp lệ",
                    Detail = (string?)null,
                    // Gộp Field và Error thành một câu duy nhất
                    Errors = valEx.Errors
                        .GroupBy(e => e.PropertyName) // Nhóm lại để tránh trùng field
                        .Select(g => new {
                            Field = g.Key.Replace("Request.", ""),
                            Error = g.First().ErrorMessage // Chỉ lấy thông báo lỗi chính
                        })
                };
            }
            else if (exception is BaseException baseEx)
            {
                statusCode = HttpStatusCode.BadRequest;
                response = new { Success = false, Message = baseEx.Message, Detail = (string?)null, Errors = (object?)null };
            }
            else
            {
                response = new
                {
                    Success = false,
                    Message = _env.IsDevelopment() ? exception.Message : "Đã có lỗi hệ thống xảy ra.",
                    Detail = _env.IsDevelopment() ? exception.StackTrace : null,
                    Errors = (object?)null
                };
            }

            context.Response.StatusCode = (int)statusCode;

            // Cấu hình JsonSerializer để hiển thị tiếng Việt và định dạng CamelCase
            var options = new JsonSerializerOptions
            {
                PropertyNamingPolicy = JsonNamingPolicy.CamelCase,
                Encoder = JavaScriptEncoder.Create(UnicodeRanges.All) // QUAN TRỌNG: Sửa lỗi hiển thị chữ
            };

            return context.Response.WriteAsync(JsonSerializer.Serialize(response, options));
        }
    }
}