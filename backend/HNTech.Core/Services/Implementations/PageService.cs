using AutoMapper;
using HNTech.Core.AgencyMaster.API.HNTechEdu.Core.Infrastructure;
using HNTech.Core.Data;
using HNTech.Core.DTOs.Page;
using HNTech.Core.Entities;
using HNTech.Core.Exceptions;
using HNTech.Core.Services.Interfaces;
using Microsoft.EntityFrameworkCore;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Threading.Tasks;

namespace HNTech.Core.Services.Implementations
{
    public class PageService : IPageService
    {
        private readonly ApplicationDbContext _context;
        private readonly IMapper _mapper;

        public PageService(ApplicationDbContext context, IMapper mapper)
        {
            _context = context;
            _mapper = mapper;
        }

        public async Task<List<PageDto>> GetAllAsync(bool? isActive = null)
        {
            var query = _context.Pages.AsNoTracking().AsQueryable();

            if (isActive.HasValue)
            {
                query = query.Where(x => x.IsActive == isActive.Value);
            }

            var items = await query
                .OrderByDescending(x => x.CreatedAt)
                .ThenByDescending(x => x.Id)
                .ToListAsync();

            return _mapper.Map<List<PageDto>>(items);
        }

        public async Task<PageDto?> GetByIdAsync(int id)
        {
            var item = await _context.Pages
                .AsNoTracking()
                .FirstOrDefaultAsync(x => x.Id == id);

            return item == null ? null : _mapper.Map<PageDto>(item);
        }

        public async Task<PageDto?> GetBySlugAsync(string slug)
        {
            var normalizedSlug = slug.Trim().ToLower();
            var item = await _context.Pages
                .AsNoTracking()
                .FirstOrDefaultAsync(x => x.Slug.ToLower() == normalizedSlug && x.IsActive);

            return item == null ? null : _mapper.Map<PageDto>(item);
        }

        public async Task<PageDto> CreateAsync(CreatePageDto dto)
        {
            var normalizedSlug = dto.Slug.Trim().ToLower();
            var slugExists = await _context.Pages.AnyAsync(x => x.Slug.ToLower() == normalizedSlug);
            if (slugExists)
            {
                throw new BaseException($"Slug '{dto.Slug}' đã tồn tại.");
            }

            var entity = _mapper.Map<Page>(dto);
            entity.Slug = normalizedSlug;
            entity.CreatedAt = DateTime.UtcNow;

            _context.Pages.Add(entity);
            await _context.SaveChangesAsync();

            return _mapper.Map<PageDto>(entity);
        }

        public async Task<PageDto?> UpdateAsync(int id, UpdatePageDto dto)
        {
            var existing = await _context.Pages.FirstOrDefaultAsync(x => x.Id == id);
            if (existing == null)
            {
                return null;
            }

            var normalizedSlug = dto.Slug.Trim().ToLower();
            var slugExists = await _context.Pages.AnyAsync(x => x.Id != id && x.Slug.ToLower() == normalizedSlug);
            if (slugExists)
            {
                throw new BaseException($"Slug '{dto.Slug}' đã tồn tại.");
            }

            _mapper.Map(dto, existing);
            existing.Slug = normalizedSlug;

            await _context.SaveChangesAsync();

            return _mapper.Map<PageDto>(existing);
        }

        public async Task<bool> DeleteAsync(int id)
        {
            var existing = await _context.Pages.FirstOrDefaultAsync(x => x.Id == id);
            if (existing == null)
            {
                return false;
            }

            _context.Pages.Remove(existing);
            await _context.SaveChangesAsync();
            return true;
        }
    }
}