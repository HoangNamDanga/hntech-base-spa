using FluentValidation;
using HNTech.Core.Behaviors;
using HNTech.Core.Mappings;
using HNTech.Core.Services.Implementations;
using HNTech.Core.Services.Interfaces;
using HNTech.Infrastructure.Services;
using MediatR;
using Microsoft.Extensions.DependencyInjection;

namespace HNTech.Core;

public static class DependencyInjection
{
    public static IServiceCollection AddApplicationServices(this IServiceCollection services)
    {
        System.Globalization.CultureInfo.DefaultThreadCurrentCulture = new System.Globalization.CultureInfo("vi-VN");
        System.Globalization.CultureInfo.DefaultThreadCurrentUICulture = new System.Globalization.CultureInfo("vi-VN");
        // 1. MediatR: Quét Assembly chứa CoreAssembly để tìm Handlers
        services.AddMediatR(cfg => cfg.RegisterServicesFromAssembly(typeof(CoreAssembly).Assembly));

        // 2. AutoMapper
        services.AddAutoMapper(typeof(AutoMapperProfile).Assembly);

        // 3. FluentValidation
        services.AddValidatorsFromAssemblyContaining<CoreAssembly>();

        // 4. Pipeline Behavior (phải đăng ký sau MediatR)
        services.AddTransient(typeof(IPipelineBehavior<,>), typeof(ValidationBehavior<,>));

        // 5. Auth Service
        services.AddScoped<IAuthService, AuthService>();
        services.AddScoped<IBannerService, BannerService>();
        services.AddScoped<IContractRequestService, ContractRequestService>();
        services.AddScoped<INewsService, NewsService>();
        services.AddScoped<IPageService, PageService>();

        services.AddScoped<ISettingService, SettingService>();

        services.AddScoped<IUserAdminService, UserAdminService>();
        services.AddScoped<IServiceItemService, ServiceItemService>();
        services.AddScoped<ICategoryService, CategoryService>();
        services.AddScoped<IProductService, ProductService>();
        services.AddScoped<IOrderService, OrderService>();
        services.AddScoped<INotificationService, NotificationService>();

        return services;
    }
}