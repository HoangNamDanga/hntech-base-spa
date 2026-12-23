using AutoMapper;
using HNTech.Core.DTOs.Banner;
using HNTech.Core.DTOs.Category;
using HNTech.Core.DTOs.ContactRequest;

using HNTech.Core.DTOs.News;
using HNTech.Core.DTOs.Notifications;
using HNTech.Core.DTOs.Orders;
using HNTech.Core.DTOs.Page;
using HNTech.Core.DTOs.Products;
using HNTech.Core.DTOs.ServiceItem;
using HNTech.Core.DTOs.Setting;

using HNTech.Core.DTOs.Users;
using HNTech.Core.Entities;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace HNTech.Core.Mappings
{
    public class AutoMapperProfile : Profile
    {
        public AutoMapperProfile()
        {
            // Ví dụ: Ánh xạ từ User entity sang DTO (nếu bạn tạo các DTO khác)
            // CreateMap<User, UserDto>(); 


            #region Banner
            CreateMap<Banner, BannerDto>();
            CreateMap<CreateBannerDto, Banner>()
                .ForMember(dest => dest.Id, opt => opt.Ignore())
                .ForMember(dest => dest.CreatedAt, opt => opt.Ignore());
            CreateMap<UpdateBannerDto, Banner>()
                .ForMember(dest => dest.Id, opt => opt.Ignore())
                .ForMember(dest => dest.CreatedAt, opt => opt.Ignore());
            #endregion

            #region ContactRequest
            CreateMap<ContactRequest, ContactRequestDto>();

            CreateMap<CreateContactRequestDto, ContactRequest>()
                .ForMember(dest => dest.Id, opt => opt.Ignore())
                .ForMember(dest => dest.Email, opt => opt.MapFrom(src => src.Email ?? string.Empty))
                .ForMember(dest => dest.Message, opt => opt.MapFrom(src => src.Message ?? string.Empty))
                .ForMember(dest => dest.RequestType, opt => opt.MapFrom(src =>
                    string.IsNullOrWhiteSpace(src.RequestType) ? "Consultation" : src.RequestType.Trim()))
                .ForMember(dest => dest.PreferredDate, opt => opt.MapFrom(src =>
                    src.PreferredDate.HasValue
                        ? (src.PreferredDate.Value.Kind == DateTimeKind.Unspecified
                            ? DateTime.SpecifyKind(src.PreferredDate.Value, DateTimeKind.Utc)
                            : src.PreferredDate.Value.ToUniversalTime())
                        : (DateTime?)null))
                .ForMember(dest => dest.TrafficSource, opt => opt.MapFrom(src =>
                    string.IsNullOrWhiteSpace(src.TrafficSource) ? "Website" : src.TrafficSource.Trim()))
                .ForMember(dest => dest.UtmCampaign, opt => opt.MapFrom(src =>
                    string.IsNullOrWhiteSpace(src.UtmCampaign) ? null : src.UtmCampaign.Trim()))
                .ForMember(dest => dest.AdminNote, opt => opt.Ignore())
                .ForMember(dest => dest.IsProcessed, opt => opt.Ignore())
                .ForMember(dest => dest.SubmittedAt, opt => opt.Ignore());

            CreateMap<UpdateContactRequestDto, ContactRequest>()
                .ForMember(dest => dest.Id, opt => opt.Ignore())
                .ForMember(dest => dest.SubmittedAt, opt => opt.Ignore())
                .ForMember(dest => dest.Email, opt => opt.MapFrom(src => src.Email ?? string.Empty))
                .ForMember(dest => dest.Message, opt => opt.MapFrom(src => src.Message ?? string.Empty))
                .ForMember(dest => dest.RequestType, opt => opt.MapFrom(src =>
                    string.IsNullOrWhiteSpace(src.RequestType) ? "Consultation" : src.RequestType.Trim()))
                .ForMember(dest => dest.PreferredDate, opt => opt.MapFrom(src =>
                    src.PreferredDate.HasValue
                        ? (src.PreferredDate.Value.Kind == DateTimeKind.Unspecified
                            ? DateTime.SpecifyKind(src.PreferredDate.Value, DateTimeKind.Utc)
                            : src.PreferredDate.Value.ToUniversalTime())
                        : (DateTime?)null))
                .ForMember(dest => dest.TrafficSource, opt => opt.Condition(src => !string.IsNullOrWhiteSpace(src.TrafficSource)));
            #endregion


            #region News
            CreateMap<News, NewsDto>();
            CreateMap<CreateNewsDto, News>()
                .ForMember(dest => dest.Id, opt => opt.Ignore())
                .ForMember(dest => dest.CreatedAt, opt => opt.Ignore());
            CreateMap<UpdateNewsDto, News>()
                .ForMember(dest => dest.Id, opt => opt.Ignore())
                .ForMember(dest => dest.CreatedAt, opt => opt.Ignore());
            #endregion

            #region Page
            CreateMap<Page, PageDto>();
            CreateMap<CreatePageDto, Page>()
                .ForMember(dest => dest.Id, opt => opt.Ignore())
                .ForMember(dest => dest.CreatedAt, opt => opt.Ignore());
            CreateMap<UpdatePageDto, Page>()
                .ForMember(dest => dest.Id, opt => opt.Ignore())
                .ForMember(dest => dest.CreatedAt, opt => opt.Ignore());
            #endregion

            #region Product
            CreateMap<Product, ProductDto>()
                .ForMember(
                    dest => dest.CategoryName,
                    opt => opt.MapFrom(src => src.Category != null ? src.Category.Title : string.Empty)
                )
                .ForMember(
                    dest => dest.CategorySlug,
                    opt => opt.MapFrom(src => src.Category != null ? src.Category.Slug : string.Empty)
                );

            CreateMap<CreateProductDto, Product>()
                .ForMember(dest => dest.Id, opt => opt.Ignore())
                .ForMember(dest => dest.Category, opt => opt.Ignore())
                .ForMember(dest => dest.OrderItems, opt => opt.Ignore())
                .ForMember(dest => dest.UpdatedAt, opt => opt.Ignore());

            CreateMap<UpdateProductDto, Product>()
                .ForMember(dest => dest.Category, opt => opt.Ignore())
                .ForMember(dest => dest.OrderItems, opt => opt.Ignore());
            #endregion
            #region Setting
            CreateMap<Setting, SettingDto>();
            CreateMap<CreateSettingDto, Setting>()
                .ForMember(dest => dest.Id, opt => opt.Ignore());
            CreateMap<UpdateSettingDto, Setting>()
                .ForMember(dest => dest.Id, opt => opt.Ignore());
            #endregion


            #region Category
            CreateMap<Category, CategoryDto>();

            CreateMap<CreateCategoryDto, Category>()
                .ForMember(dest => dest.Id, opt => opt.Ignore())
                .ForMember(dest => dest.Title, opt => opt.MapFrom(src => src.Title.Trim()))
                .ForMember(dest => dest.Slug, opt => opt.MapFrom(src => src.Slug.Trim().ToLowerInvariant()))
                .ForMember(dest => dest.CategoryType, opt => opt.MapFrom(src =>
                    string.IsNullOrWhiteSpace(src.CategoryType) ? "Service" : src.CategoryType.Trim()))
                .ForMember(dest => dest.MetaTitle, opt => opt.MapFrom(src =>
                    string.IsNullOrWhiteSpace(src.MetaTitle) ? src.Title.Trim() : src.MetaTitle.Trim()))
                .ForMember(dest => dest.MetaDescription, opt => opt.MapFrom(src =>
                    string.IsNullOrWhiteSpace(src.MetaDescription) ? src.Description : src.MetaDescription.Trim()))
                .ForMember(dest => dest.CreatedAt, opt => opt.Ignore())
                .ForMember(dest => dest.ServiceItems, opt => opt.Ignore());

            CreateMap<UpdateCategoryDto, Category>()
                .ForMember(dest => dest.Id, opt => opt.Ignore())
                .ForMember(dest => dest.Title, opt => opt.MapFrom(src => src.Title.Trim()))
                .ForMember(dest => dest.Slug, opt => opt.MapFrom(src => src.Slug.Trim().ToLowerInvariant()))
                .ForMember(dest => dest.CategoryType, opt => opt.MapFrom(src =>
                    string.IsNullOrWhiteSpace(src.CategoryType) ? "Service" : src.CategoryType.Trim()))
                .ForMember(dest => dest.MetaTitle, opt => opt.MapFrom(src =>
                    string.IsNullOrWhiteSpace(src.MetaTitle) ? src.Title.Trim() : src.MetaTitle.Trim()))
                .ForMember(dest => dest.MetaDescription, opt => opt.MapFrom(src =>
                    string.IsNullOrWhiteSpace(src.MetaDescription) ? src.Description : src.MetaDescription.Trim()))
                .ForMember(dest => dest.CreatedAt, opt => opt.Ignore())
                .ForMember(dest => dest.ServiceItems, opt => opt.Ignore());
            #endregion

            #region Order
            CreateMap<CreateOrderDto, Order>()
                .ForMember(dest => dest.Items, opt => opt.Ignore());

            CreateMap<OrderItem, OrderItemDto>();
            CreateMap<Order, OrderDto>();
            #endregion
            #region ServiceItem
            CreateMap<ServiceItem, ServiceItemDto>()
                .ForMember(dest => dest.CategoryTitle, opt => opt.MapFrom(src =>
                    src.Category != null ? src.Category.Title : string.Empty));

            CreateMap<CreateServiceItemDto, ServiceItem>()
                .ForMember(dest => dest.Id, opt => opt.Ignore())
                .ForMember(dest => dest.Title, opt => opt.MapFrom(src => src.Title.Trim()))
                .ForMember(dest => dest.Slug, opt => opt.MapFrom(src => src.Slug.Trim().ToLowerInvariant()))
                .ForMember(dest => dest.ItemType, opt => opt.MapFrom(src =>
                    string.IsNullOrWhiteSpace(src.ItemType) ? "Service" : src.ItemType.Trim()))
                .ForMember(dest => dest.Content, opt => opt.MapFrom(src => src.Content ?? string.Empty))
                .ForMember(dest => dest.MetaTitle, opt => opt.MapFrom(src =>
                    string.IsNullOrWhiteSpace(src.MetaTitle) ? src.Title.Trim() : src.MetaTitle.Trim()))
                .ForMember(dest => dest.MetaDescription, opt => opt.MapFrom(src =>
                    string.IsNullOrWhiteSpace(src.MetaDescription) ? src.ShortDescription : src.MetaDescription.Trim()))
                .ForMember(dest => dest.CreatedAt, opt => opt.Ignore())
                .ForMember(dest => dest.Category, opt => opt.Ignore());

            CreateMap<UpdateServiceItemDto, ServiceItem>()
                .ForMember(dest => dest.Id, opt => opt.Ignore())
                .ForMember(dest => dest.Title, opt => opt.MapFrom(src => src.Title.Trim()))
                .ForMember(dest => dest.Slug, opt => opt.MapFrom(src => src.Slug.Trim().ToLowerInvariant()))
                .ForMember(dest => dest.ItemType, opt => opt.MapFrom(src =>
                    string.IsNullOrWhiteSpace(src.ItemType) ? "Service" : src.ItemType.Trim()))
                .ForMember(dest => dest.Content, opt => opt.MapFrom(src => src.Content ?? string.Empty))
                .ForMember(dest => dest.MetaTitle, opt => opt.MapFrom(src =>
                    string.IsNullOrWhiteSpace(src.MetaTitle) ? src.Title.Trim() : src.MetaTitle.Trim()))
                .ForMember(dest => dest.MetaDescription, opt => opt.MapFrom(src =>
                    string.IsNullOrWhiteSpace(src.MetaDescription) ? src.ShortDescription : src.MetaDescription.Trim()))
                .ForMember(dest => dest.CreatedAt, opt => opt.Ignore())
                .ForMember(dest => dest.Category, opt => opt.Ignore());
            #endregion

            #region User
            CreateMap<User, UserAdminDto>()
            .ForMember(
                dest => dest.Role,
                opt => opt.MapFrom(src => src.Roles.Select(r => r.Name).FirstOrDefault() ?? "User"));
            #endregion

            #region Notification
            CreateMap<Notification, NotificationDto>();
            CreateMap<CreateNotificationDto, Notification>();
            #endregion
        }
    }
}
