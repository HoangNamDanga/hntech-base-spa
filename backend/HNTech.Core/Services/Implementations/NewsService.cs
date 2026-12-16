using AutoMapper;
using HNTech.Core.AgencyMaster.API.HNTechEdu.Core.Infrastructure;
using HNTech.Core.Data;
using HNTech.Core.DTOs.News;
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
    public class NewsService : INewsService
    {
        private readonly ApplicationDbContext _context;
        private readonly IMapper _mapper;

        public NewsService(ApplicationDbContext context, IMapper mapper)
        {
            _context = context;
            _mapper = mapper;
        }

        public async Task<List<NewsDto>> GetAllAsync(bool? isActive = null)
        {
            var query = _context.News.AsNoTracking().AsQueryable();

            if (isActive.HasValue)
            {
                query = query.Where(x => x.IsActive == isActive.Value);
            }

            var items = await query
                .OrderByDescending(x => x.CreatedAt)
                .ThenByDescending(x => x.Id)
                .ToListAsync();

            return _mapper.Map<List<NewsDto>>(items);
        }

        public async Task<NewsDto?> GetByIdAsync(int id)
        {
            var item = await _context.News
                .AsNoTracking()
                .FirstOrDefaultAsync(x => x.Id == id);

            return item == null ? null : _mapper.Map<NewsDto>(item);
        }

        public async Task<NewsDto?> GetBySlugAsync(string slug)
        {
            var normalizedSlug = slug.Trim().ToLower();
            var item = await _context.News
                .AsNoTracking()
                .FirstOrDefaultAsync(x => x.Slug.ToLower() == normalizedSlug && x.IsActive);

            return item == null ? null : _mapper.Map<NewsDto>(item);
        }

        public async Task<NewsDto> CreateAsync(CreateNewsDto dto)
        {
            var normalizedSlug = dto.Slug.Trim().ToLower();
            var slugExists = await _context.News.AnyAsync(x => x.Slug.ToLower() == normalizedSlug);
            if (slugExists)
            {
                throw new BaseException($"Slug '{dto.Slug}' đã tồn tại.");
            }

            var entity = _mapper.Map<News>(dto);
            entity.Slug = normalizedSlug;
            entity.CreatedAt = DateTime.UtcNow;

            _context.News.Add(entity);
            await _context.SaveChangesAsync();

            return _mapper.Map<NewsDto>(entity);
        }

        public async Task<NewsDto?> UpdateAsync(int id, UpdateNewsDto dto)
        {
            var existing = await _context.News.FirstOrDefaultAsync(x => x.Id == id);
            if (existing == null)
            {
                return null;
            }

            var normalizedSlug = dto.Slug.Trim().ToLower();
            var slugExists = await _context.News.AnyAsync(x => x.Id != id && x.Slug.ToLower() == normalizedSlug);
            if (slugExists)
            {
                throw new BaseException($"Slug '{dto.Slug}' đã tồn tại.");
            }

            _mapper.Map(dto, existing);
            existing.Slug = normalizedSlug;

            await _context.SaveChangesAsync();

            return _mapper.Map<NewsDto>(existing);
        }

        public async Task<bool> DeleteAsync(int id)
        {
            var existing = await _context.News.FirstOrDefaultAsync(x => x.Id == id);
            if (existing == null)
            {
                return false;
            }

            _context.News.Remove(existing);
            await _context.SaveChangesAsync();
            return true;
        }
    }
}