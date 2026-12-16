using System.Globalization;
using System.Text;
using System.Text.RegularExpressions;
using AutoMapper;
using AutoMapper.QueryableExtensions;
using HNTech.Core.Data;
using HNTech.Core.DTOs.Products;
using HNTech.Core.Entities;
using HNTech.Core.Services.Interfaces;
using Microsoft.EntityFrameworkCore;

namespace HNTech.Core.Services.Implementations
{
    public class ProductService : IProductService
    {
        private readonly ApplicationDbContext _db;
        private readonly IMapper _mapper;

        public ProductService(ApplicationDbContext db, IMapper mapper)
        {
            _db = db;
            _mapper = mapper;
        }

        public async Task<List<ProductDto>> GetAllAsync(
            string? keyword = null,
            int? categoryId = null,
            bool? isFeatured = null,
            bool? isActive = null,
            CancellationToken cancellationToken = default)
        {
            var query = _db.Products
                .AsNoTracking()
                .AsQueryable();

            if (!string.IsNullOrWhiteSpace(keyword))
            {
                var trimmed = keyword.Trim().ToLower();
                query = query.Where(p =>
                    p.Title.ToLower().Contains(trimmed) ||
                    p.Slug.ToLower().Contains(trimmed) ||
                    (p.Sku != null && p.Sku.ToLower().Contains(trimmed)) ||
                    (p.ShortDescription != null && p.ShortDescription.ToLower().Contains(trimmed)));
            }

            if (categoryId.HasValue)
            {
                query = query.Where(p => p.CategoryId == categoryId.Value);
            }

            if (isFeatured.HasValue)
            {
                query = query.Where(p => p.IsFeatured == isFeatured.Value);
            }

            if (isActive.HasValue)
            {
                query = query.Where(p => p.IsActive == isActive.Value);
            }

            return await query
                .OrderByDescending(p => p.IsFeatured)
                .ThenByDescending(p => p.CreatedAt)
                .ThenByDescending(p => p.Id)
                .ProjectTo<ProductDto>(_mapper.ConfigurationProvider)
                .ToListAsync(cancellationToken);
        }

        public async Task<ProductDto?> GetByIdAsync(int id, CancellationToken cancellationToken = default)
        {
            return await _db.Products
                .AsNoTracking()
                .Where(p => p.Id == id)
                .ProjectTo<ProductDto>(_mapper.ConfigurationProvider)
                .FirstOrDefaultAsync(cancellationToken);
        }

        public async Task<ProductDto?> GetBySlugAsync(string slug, CancellationToken cancellationToken = default)
        {
            return await _db.Products
                .AsNoTracking()
                .Where(p => p.Slug == slug)
                .ProjectTo<ProductDto>(_mapper.ConfigurationProvider)
                .FirstOrDefaultAsync(cancellationToken);
        }

        public async Task<ProductDto> CreateAsync(CreateProductDto dto, CancellationToken cancellationToken = default)
        {
            ValidateProductInput(dto);

            var categoryExists = await _db.Categories
                .AnyAsync(c => c.Id == dto.CategoryId, cancellationToken);
            if (!categoryExists)
            {
                throw new InvalidOperationException($"Danh mục (Id={dto.CategoryId}) không tồn tại.");
            }

            var entity = _mapper.Map<Product>(dto);
            entity.Slug = await GenerateUniqueSlugAsync(
                string.IsNullOrWhiteSpace(dto.Slug) ? dto.Title : dto.Slug,
                excludeId: null,
                cancellationToken);
            entity.CreatedAt = DateTime.UtcNow;

            _db.Products.Add(entity);
            await _db.SaveChangesAsync(cancellationToken);

            return (await GetByIdAsync(entity.Id, cancellationToken))!;
        }

        public async Task<ProductDto?> UpdateAsync(
            int id,
            UpdateProductDto dto,
            CancellationToken cancellationToken = default)
        {
            ValidateProductInput(dto);

            var entity = await _db.Products
                .FirstOrDefaultAsync(p => p.Id == id, cancellationToken);

            if (entity == null)
            {
                return null;
            }

            var categoryExists = await _db.Categories
                .AnyAsync(c => c.Id == dto.CategoryId, cancellationToken);
            if (!categoryExists)
            {
                throw new InvalidOperationException($"Danh mục (Id={dto.CategoryId}) không tồn tại.");
            }

            _mapper.Map(dto, entity);
            entity.Slug = await GenerateUniqueSlugAsync(
                string.IsNullOrWhiteSpace(dto.Slug) ? dto.Title : dto.Slug,
                excludeId: id,
                cancellationToken);
            entity.UpdatedAt = DateTime.UtcNow;

            await _db.SaveChangesAsync(cancellationToken);

            return await GetByIdAsync(entity.Id, cancellationToken);
        }

        public async Task<bool> DeleteAsync(int id, CancellationToken cancellationToken = default)
        {
            var entity = await _db.Products
                .Include(p => p.OrderItems)
                .FirstOrDefaultAsync(p => p.Id == id, cancellationToken);

            if (entity == null)
            {
                return false;
            }

            if (entity.OrderItems.Any())
            {
                throw new InvalidOperationException("Không thể xóa sản phẩm đã phát sinh trong đơn hàng.");
            }

            _db.Products.Remove(entity);
            await _db.SaveChangesAsync(cancellationToken);
            return true;
        }

        private static void ValidateProductInput(CreateProductDto dto)
        {
            if (string.IsNullOrWhiteSpace(dto.Title))
            {
                throw new InvalidOperationException("Tên/tiêu đề sản phẩm không được để trống.");
            }

            if (dto.Price < 0)
            {
                throw new InvalidOperationException("Giá sản phẩm không được nhỏ hơn 0.");
            }

            if (dto.CompareAtPrice.HasValue && dto.CompareAtPrice.Value < 0)
            {
                throw new InvalidOperationException("Giá so sánh không được nhỏ hơn 0.");
            }

            if (dto.StockQuantity < 0)
            {
                throw new InvalidOperationException("Số lượng tồn kho không được nhỏ hơn 0.");
            }
        }

        private async Task<string> GenerateUniqueSlugAsync(
            string source,
            int? excludeId,
            CancellationToken cancellationToken)
        {
            var baseSlug = ToSlug(source);
            if (string.IsNullOrWhiteSpace(baseSlug))
            {
                baseSlug = "san-pham";
            }

            var slug = baseSlug;
            var counter = 1;

            while (await _db.Products.AnyAsync(
                p => p.Slug == slug && (!excludeId.HasValue || p.Id != excludeId.Value),
                cancellationToken))
            {
                slug = $"{baseSlug}-{counter}";
                counter++;
            }

            return slug;
        }

        private static string ToSlug(string text)
        {
            var normalized = text.Trim().ToLowerInvariant().Normalize(NormalizationForm.FormD);
            var sb = new StringBuilder();

            foreach (var ch in normalized)
            {
                var category = CharUnicodeInfo.GetUnicodeCategory(ch);
                if (category != UnicodeCategory.NonSpacingMark)
                {
                    sb.Append(ch == 'đ' ? 'd' : ch);
                }
            }

            var withoutDiacritics = sb.ToString().Normalize(NormalizationForm.FormC);
            var slug = Regex.Replace(withoutDiacritics, @"[^a-z0-9\s-]", "");
            slug = Regex.Replace(slug, @"[\s-]+", "-").Trim('-');
            return slug;
        }
    }
}