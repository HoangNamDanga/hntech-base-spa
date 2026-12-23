
using HNTech.Core.Entities;
using Microsoft.EntityFrameworkCore;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace HNTech.Core.Data
{
    public class ApplicationDbContext : DbContext
    {
        public ApplicationDbContext(DbContextOptions<ApplicationDbContext> options) : base(options) { }
        public DbSet<User> Users { get; set; }
        public DbSet<News> News { get; set; }
        public DbSet<Page> Pages { get; set; }

        public DbSet<ContactRequest> ContactRequests { get; set; }
        public DbSet<Banner> Banners { get; set; }
        public DbSet<Setting> Settings { get; set; }
        public DbSet<Role> Roles { get; set; }
        public DbSet<Category> Categories { get; set; }
        public DbSet<Notification> Notifications => Set<Notification>();
        public DbSet<Product> Products { get; set; }
        public DbSet<Order> Orders { get; set; }
        public DbSet<OrderItem> OrderItems { get; set; }

        public DbSet<ServiceItem> ServiceItems { get; set; }
        public DbSet<RefreshToken> RefreshTokens => Set<RefreshToken>();
        protected override void OnModelCreating(ModelBuilder modelBuilder)
        {
            base.OnModelCreating(modelBuilder);

            modelBuilder.Entity<User>()
                .HasMany(u => u.Roles)
                .WithMany(r => r.Users)
                .UsingEntity(j => j.ToTable("UserRoles"));
            modelBuilder.Entity<Role>().HasData(
                    new Role { Id = 1, Name = "Admin" },
                    new Role { Id = 2, Name = "User" }
                );


            modelBuilder.Entity<RefreshToken>(entity =>
            {
                entity.ToTable("RefreshTokens");
                entity.HasKey(x => x.Id);
                entity.Property(x => x.Id).UseIdentityByDefaultColumn();

                entity.Property(x => x.Token).IsRequired().HasMaxLength(256);
                entity.HasIndex(x => x.Token).IsUnique();
                entity.HasIndex(x => x.UserId);

                entity.HasOne(x => x.User)
                    .WithMany() // hoặc .WithMany(u => u.RefreshTokens) nếu bạn thêm navigation vào User
                    .HasForeignKey(x => x.UserId)
                    .OnDelete(DeleteBehavior.Cascade);
            });


            // --- Notification ---
            modelBuilder.Entity<Notification>(entity =>
            {
                entity.ToTable("Notifications");
                entity.HasKey(x => x.Id);
                entity.Property(x => x.Id).UseIdentityByDefaultColumn();

                entity.Property(x => x.Title).IsRequired().HasMaxLength(200);
                entity.Property(x => x.Body).HasMaxLength(1000);
                entity.Property(x => x.Href).HasMaxLength(500);
                entity.Property(x => x.Audience)
                    .IsRequired()
                    .HasMaxLength(50)
                    .HasDefaultValue("Admin");
                entity.Property(x => x.IsRead).HasDefaultValue(false);
                entity.Property(x => x.CreatedAt).IsRequired();

                entity.HasIndex(x => new { x.Audience, x.IsRead, x.CreatedAt });
            });

            // --- Product ---
            modelBuilder.Entity<Product>(entity =>
            {
                entity.ToTable("Products");
                entity.HasKey(x => x.Id);
                entity.Property(x => x.Id).UseIdentityByDefaultColumn();

                entity.Property(x => x.Title).IsRequired().HasMaxLength(250);
                entity.Property(x => x.Slug).IsRequired().HasMaxLength(270);
                entity.HasIndex(x => x.Slug).IsUnique();

                entity.Property(x => x.Sku).HasMaxLength(100);
                entity.HasIndex(x => x.Sku);

                entity.Property(x => x.Price).HasColumnType("decimal(18,2)");
                entity.Property(x => x.CompareAtPrice).HasColumnType("decimal(18,2)");

                entity.HasOne(x => x.Category)
                    .WithMany(x => x.Products)
                    .HasForeignKey(x => x.CategoryId)
                    .OnDelete(DeleteBehavior.Restrict);
            });

            // --- Order ---
            modelBuilder.Entity<Order>(entity =>
            {
                entity.ToTable("Orders");
                entity.HasKey(x => x.Id);
                entity.Property(x => x.Id).UseIdentityByDefaultColumn();

                entity.Property(x => x.OrderCode).IsRequired().HasMaxLength(50);
                entity.HasIndex(x => x.OrderCode).IsUnique();

                entity.Property(x => x.CustomerName).IsRequired().HasMaxLength(150);
                entity.Property(x => x.CustomerPhone).IsRequired().HasMaxLength(30);
                entity.Property(x => x.CustomerEmail).HasMaxLength(150);
                entity.Property(x => x.ShippingAddress).IsRequired().HasMaxLength(500);
                entity.Property(x => x.PaymentMethod).HasMaxLength(50);

                entity.Property(x => x.SubTotal).HasColumnType("decimal(18,2)");
                entity.Property(x => x.ShippingFee).HasColumnType("decimal(18,2)");
                entity.Property(x => x.DiscountAmount).HasColumnType("decimal(18,2)");
                entity.Property(x => x.TotalAmount).HasColumnType("decimal(18,2)");

                entity.HasOne(x => x.User)
                    .WithMany()
                    .HasForeignKey(x => x.UserId)
                    .OnDelete(DeleteBehavior.SetNull);
            });

            // --- OrderItem ---
            modelBuilder.Entity<OrderItem>(entity =>
            {
                entity.ToTable("OrderItems");
                entity.HasKey(x => x.Id);
                entity.Property(x => x.Id).UseIdentityByDefaultColumn();

                entity.Property(x => x.ProductName).IsRequired().HasMaxLength(250);
                entity.Property(x => x.ProductSku).HasMaxLength(100);

                entity.Property(x => x.UnitPrice).HasColumnType("decimal(18,2)");
                entity.Property(x => x.LineTotal).HasColumnType("decimal(18,2)");

                entity.HasOne(x => x.Order)
                    .WithMany(x => x.Items)
                    .HasForeignKey(x => x.OrderId)
                    .OnDelete(DeleteBehavior.Cascade);

                entity.HasOne(x => x.Product)
                    .WithMany(x => x.OrderItems)
                    .HasForeignKey(x => x.ProductId)
                    .OnDelete(DeleteBehavior.Restrict);
            });



            // Đảm bảo Slug là duy nhất để tránh trùng lặp URL
            modelBuilder.Entity<News>().HasIndex(n => n.Slug).IsUnique();
            modelBuilder.Entity<Page>().HasIndex(p => p.Slug).IsUnique();
        }
    }
}
