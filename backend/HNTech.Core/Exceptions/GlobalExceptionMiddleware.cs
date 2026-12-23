using HNTech.Core.Exceptions;
using Microsoft.AspNetCore.Http;
using Microsoft.Extensions.Hosting;
using System;
using System.Linq;
using System.Net;
using System.Text.Encodings.Web;
using System.Text.Json;
using System.Text.Unicode;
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
                    Code = "VALIDATION_ERROR",
                    Message = "Dữ liệu không hợp lệ",
                    Detail = (string?)null,
                    Errors = valEx.Errors
                        .GroupBy(e => e.PropertyName)
                        .Select(g => new
                        {
                            Field = g.Key.Replace("Request.", ""),
                            Error = g.First().ErrorMessage
                        })
                };
            }
            else if (exception is BaseException baseEx)
            {
                statusCode = baseEx.StatusCode;
                response = new
                {
                    Success = false,
                    Code = baseEx.ErrorCode,
                    Message = baseEx.Message,
                    Detail = (string?)null,
                    Errors = (object?)null
                };
            }
            else
            {
                response = new
                {
                    Success = false,
                    Code = "INTERNAL_ERROR",
                    Message = _env.IsDevelopment() ? exception.Message : "Đã có lỗi hệ thống xảy ra.",
                    Detail = _env.IsDevelopment() ? exception.StackTrace : null,
                    Errors = (object?)null
                };
            }

            context.Response.StatusCode = (int)statusCode;

            var options = new JsonSerializerOptions
            {
                PropertyNamingPolicy = JsonNamingPolicy.CamelCase,
                Encoder = JavaScriptEncoder.Create(UnicodeRanges.All)
            };

            return context.Response.WriteAsync(JsonSerializer.Serialize(response, options));
        }
    }
}
