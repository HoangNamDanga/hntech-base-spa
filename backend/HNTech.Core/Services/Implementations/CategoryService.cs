using System.Collections.Generic;
using System.Linq;
using System.Threading;
using System.Threading.Tasks;
using AutoMapper;
using AutoMapper.QueryableExtensions;
using HNTech.Core.Data;
using HNTech.Core.DTOs.Category;
using HNTech.Core.Entities;
using HNTech.Core.Services.Interfaces;
using Microsoft.EntityFrameworkCore;

namespace HNTech.Core.Services.Implementations
{
    public class CategoryService : ICategoryService
    {
        private readonly ApplicationDbContext _context;
        private readonly IMapper _mapper;

        public CategoryService(ApplicationDbContext context, IMapper mapper)
        {
            _context = context;
            _mapper = mapper;
        }

        public async Task<List<CategoryDto>> GetAllAsync(bool? isActive = null, string? categoryType = null, CancellationToken ct = default)
        {
            var query = _context.Categories.AsNoTracking().AsQueryable();

            if (isActive.HasValue)
                query = query.Where(x => x.IsActive == isActive.Value);

            if (!string.IsNullOrWhiteSpace(categoryType))
            {
                var type = categoryType.Trim();
                query = query.Where(x => x.CategoryType == type);
            }

            return await query
                .OrderBy(x => x.DisplayOrder)
                .ThenByDescending(x => x.CreatedAt)
                .ProjectTo<CategoryDto>(_mapper.ConfigurationProvider)
                .ToListAsync(ct);
        }

        public async Task<CategoryDto?> GetByIdAsync(int id, CancellationToken ct = default)
        {
            var entity = await _context.Categories
                .AsNoTracking()
                .FirstOrDefaultAsync(x => x.Id == id, ct);

            return entity == null ? null : _mapper.Map<CategoryDto>(entity);
        }

        public async Task<CategoryDto?> GetBySlugAsync(string slug, CancellationToken ct = default)
        {
            var normalizedSlug = slug.Trim().ToLowerInvariant();
            var entity = await _context.Categories
                .AsNoTracking()
                .FirstOrDefaultAsync(x => x.Slug == normalizedSlug, ct);

            return entity == null ? null : _mapper.Map<CategoryDto>(entity);
        }

        public async Task<CategoryDto> CreateAsync(CreateCategoryDto dto, CancellationToken ct = default)
        {
            var entity = _mapper.Map<Category>(dto);

            _context.Categories.Add(entity);
            await _context.SaveChangesAsync(ct);

            return _mapper.Map<CategoryDto>(entity);
        }

        public async Task<CategoryDto?> UpdateAsync(int id, UpdateCategoryDto dto, CancellationToken ct = default)
        {
            var entity = await _context.Categories.FirstOrDefaultAsync(x => x.Id == id, ct);
            if (entity == null) return null;

            _mapper.Map(dto, entity);
            await _context.SaveChangesAsync(ct);

            return _mapper.Map<CategoryDto>(entity);
        }

        public async Task<bool> DeleteAsync(int id, CancellationToken ct = default)
        {
            var entity = await _context.Categories.FirstOrDefaultAsync(x => x.Id == id, ct);
            if (entity == null) return false;

            _context.Categories.Remove(entity);
            await _context.SaveChangesAsync(ct);
            return true;
        }
    }
}
