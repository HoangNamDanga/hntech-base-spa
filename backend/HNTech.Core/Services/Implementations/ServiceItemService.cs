using System.Collections.Generic;
using System.Linq;
using System.Threading;
using System.Threading.Tasks;
using AutoMapper;
using AutoMapper.QueryableExtensions;
using HNTech.Core.Data;
using HNTech.Core.DTOs.ServiceItem;
using HNTech.Core.Entities;
using HNTech.Core.Services.Interfaces;
using Microsoft.EntityFrameworkCore;

namespace HNTech.Core.Services.Implementations
{
    public class ServiceItemService : IServiceItemService
    {
        private readonly ApplicationDbContext _context;
        private readonly IMapper _mapper;

        public ServiceItemService(ApplicationDbContext context, IMapper mapper)
        {
            _context = context;
            _mapper = mapper;
        }

        public async Task<List<ServiceItemDto>> GetListAsync(
            int? categoryId = null,
            string? categorySlug = null,
            string? itemType = null,
            bool? isFeatured = null,
            bool? isActive = true,
            string? search = null,
            CancellationToken cancellationToken = default)
        {
            var query = _context.ServiceItems
                .AsNoTracking()
                .AsQueryable();

            if (categoryId.HasValue)
                query = query.Where(x => x.CategoryId == categoryId.Value);

            if (!string.IsNullOrWhiteSpace(categorySlug))
            {
                var normalizedSlug = categorySlug.Trim().ToLowerInvariant();
                query = query.Where(x => x.Category != null && x.Category.Slug == normalizedSlug);
            }

            if (!string.IsNullOrWhiteSpace(itemType))
            {
                var type = itemType.Trim();
                query = query.Where(x => x.ItemType == type);
            }

            if (isFeatured.HasValue)
                query = query.Where(x => x.IsFeatured == isFeatured.Value);

            if (isActive.HasValue)
                query = query.Where(x => x.IsActive == isActive.Value);

            if (!string.IsNullOrWhiteSpace(search))
            {
                var keyword = search.Trim().ToLower();
                query = query.Where(x =>
                    x.Title.ToLower().Contains(keyword) ||
                    (x.ShortDescription != null && x.ShortDescription.ToLower().Contains(keyword)));
            }

            return await query
                .OrderBy(x => x.DisplayOrder)
                .ThenByDescending(x => x.CreatedAt)
                .ProjectTo<ServiceItemDto>(_mapper.ConfigurationProvider)
                .ToListAsync(cancellationToken);
        }

        public async Task<ServiceItemDto?> GetByIdAsync(int id, CancellationToken cancellationToken = default)
        {
            var entity = await _context.ServiceItems
                .AsNoTracking()
                .Include(x => x.Category)
                .FirstOrDefaultAsync(x => x.Id == id, cancellationToken);

            return entity == null ? null : _mapper.Map<ServiceItemDto>(entity);
        }

        public async Task<ServiceItemDto?> GetBySlugAsync(string slug, CancellationToken cancellationToken = default)
        {
            var normalizedSlug = slug.Trim().ToLowerInvariant();
            var entity = await _context.ServiceItems
                .AsNoTracking()
                .Include(x => x.Category)
                .FirstOrDefaultAsync(x => x.Slug == normalizedSlug, cancellationToken);

            return entity == null ? null : _mapper.Map<ServiceItemDto>(entity);
        }

        public async Task<ServiceItemDto> CreateAsync(CreateServiceItemDto dto, CancellationToken cancellationToken = default)
        {
            var entity = _mapper.Map<ServiceItem>(dto);

            _context.ServiceItems.Add(entity);
            await _context.SaveChangesAsync(cancellationToken);

            await _context.Entry(entity).Reference(x => x.Category).LoadAsync(cancellationToken);
            return _mapper.Map<ServiceItemDto>(entity);
        }

        public async Task<ServiceItemDto?> UpdateAsync(int id, UpdateServiceItemDto dto, CancellationToken cancellationToken = default)
        {
            var entity = await _context.ServiceItems.FirstOrDefaultAsync(x => x.Id == id, cancellationToken);
            if (entity == null) return null;

            _mapper.Map(dto, entity);
            await _context.SaveChangesAsync(cancellationToken);

            await _context.Entry(entity).Reference(x => x.Category).LoadAsync(cancellationToken);
            return _mapper.Map<ServiceItemDto>(entity);
        }

        public async Task<bool> DeleteAsync(int id, CancellationToken cancellationToken = default)
        {
            var entity = await _context.ServiceItems.FirstOrDefaultAsync(x => x.Id == id, cancellationToken);
            if (entity == null) return false;

            _context.ServiceItems.Remove(entity);
            await _context.SaveChangesAsync(cancellationToken);
            return true;
        }
    }
}
