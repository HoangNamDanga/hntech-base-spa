using HNTech.Core; // ?? dùng ???c AddApplicationServices
using HNTech.Core.Api.Hubs;
using HNTech.Core.Api.Services;
using HNTech.Core.Data;
using HNTech.Core.Exceptions;
using HNTech.Core.Services.Implementations;
using HNTech.Core.Services.Interfaces;
using Microsoft.AspNetCore.Authentication.JwtBearer;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.FileProviders;
using Microsoft.IdentityModel.Tokens;
using Scalar.AspNetCore;
using System.IdentityModel.Tokens.Jwt;
using System.Text;


JwtSecurityTokenHandler.DefaultInboundClaimTypeMap.Clear();
JwtSecurityTokenHandler.DefaultOutboundClaimTypeMap.Clear();


var builder = WebApplication.CreateBuilder(args);

//D?ch v? core
builder.Services.AddCors(options =>
{
    options.AddPolicy("AllowFrontendClient",
        policy =>
        {
            policy.WithOrigins(
                    "http://localhost:3000",
                    "http://localhost:3001",
                    "http://localhost:3002"
                  )
                  .AllowAnyHeader()
                  .AllowAnyMethod()
                  .AllowCredentials();
        });
});


// --- C?U HÌNH D?CH V? ---
builder.Services.AddControllers() // ?? hi?n th? các l?i ti?ng vi?t
    .AddJsonOptions(options =>
    {
        options.JsonSerializerOptions.Encoder = System.Text.Encodings.Web.JavaScriptEncoder.Create(System.Text.Unicode.UnicodeRanges.All);
    }); builder.Services.AddOpenApi();

builder.Services.AddSignalR();


// Database
builder.Services.AddDbContext<ApplicationDbContext>(options =>
    options.UseNpgsql(builder.Configuration.GetConnectionString("DefaultConnection")));

// ??ng ký toàn b? Services t? layer Core (G?n gàng!)
builder.Services.AddApplicationServices();

// Publisher realtime cho NotificationService (n?m ? Api ?? g?i IHubContext<NotificationHub>)
builder.Services.AddScoped<INotificationRealtimePublisher, SignalRNotificationPublisher>();

var jwtKey = builder.Configuration["Jwt:Key"]
    ?? throw new InvalidOperationException("Missing Jwt:Key configuration.");

builder.Services.Configure<TelegramNotifyOptions>(
    builder.Configuration.GetSection("TelegramNotify"));
builder.Services.AddHttpClient<ITelegramBookingNotifier, TelegramBookingNotifier>();


// Authentication
builder.Services.AddAuthentication(JwtBearerDefaults.AuthenticationScheme)
    .AddJwtBearer(options =>
    {
        options.TokenValidationParameters = new TokenValidationParameters
        {
            ValidateIssuer = true,
            ValidateAudience = true,
            ValidateLifetime = true,
            ValidateIssuerSigningKey = true,
            ValidIssuer = builder.Configuration["Jwt:Issuer"],
            ValidAudience = builder.Configuration["Jwt:Audience"],
            IssuerSigningKey = new SymmetricSecurityKey(Encoding.UTF8.GetBytes(jwtKey)),
        };

        options.Events = new JwtBearerEvents
        {
            OnMessageReceived = context =>
            {
                var accessToken = context.Request.Query["access_token"];
                var path = context.HttpContext.Request.Path;

                if (!string.IsNullOrEmpty(accessToken) &&
                    path.StartsWithSegments("/hubs/notifications"))
                {
                    context.Token = accessToken;
                }

                return Task.CompletedTask;
            }
        };
    });



var app = builder.Build();


// T?o Scope ?? ch?y Seeder
// Ph?n này s? ki?m tra sau khi deploy - ph?i t?o ?c admin
using (var scope = app.Services.CreateScope())
{
    var services = scope.ServiceProvider;
    var context = services.GetRequiredService<ApplicationDbContext>();
    var configuration = services.GetRequiredService<IConfiguration>();

    // T? ??ng áp d?ng Migration (n?u c?n) và ch?y Seeder
    await context.Database.MigrateAsync();
    await DatabaseSeeder.SeedAsync(context, configuration);


}
// --- HTTP PIPELINE ---
if (app.Environment.IsDevelopment())
{
    app.MapOpenApi();
    app.MapScalarApiReference(options => {
        options.WithTitle("HNTech API Documentation");
        options.WithTheme(ScalarTheme.DeepSpace);
    });
}
app.UseCors("AllowFrontendClient");
app.UseMiddleware<GlobalExceptionMiddleware>();
app.UseHttpsRedirection();

app.UseStaticFiles();


var uploadsRoot = Path.Combine(
    builder.Environment.WebRootPath ?? Path.Combine(builder.Environment.ContentRootPath, "wwwroot"),
    "uploads"
);
Directory.CreateDirectory(uploadsRoot);

app.UseStaticFiles(new StaticFileOptions
{
    FileProvider = new PhysicalFileProvider(uploadsRoot),
    RequestPath = "/uploads"
});


app.UseAuthentication();
app.UseAuthorization();

app.MapControllers();
app.MapHub<NotificationHub>("/hubs/notifications");
app.Run();