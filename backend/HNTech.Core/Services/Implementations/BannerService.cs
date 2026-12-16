using AutoMapper;
using HNTech.Core.Data;
using HNTech.Core.DTOs;
using HNTech.Core.DTOs.Banner;
using HNTech.Core.Entities;
using HNTech.Core.Services.Interfaces;
using Microsoft.EntityFrameworkCore;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Threading.Tasks;

namespace HNTech.Core.Services.Implementations
{
    public class BannerService : IBannerService
    {
        private readonly ApplicationDbContext _context;
        private readonly IMapper _mapper;

        public BannerService(ApplicationDbContext context, IMapper mapper)
        {
            _context = context;
            _mapper = mapper;
        }

        public async Task<List<BannerDto>> GetAllAsync(bool? isActive = null)
        {
            var query = _context.Banners.AsNoTracking().AsQueryable();

            if (isActive.HasValue)
            {
                query = query.Where(b => b.IsActive == isActive.Value);
            }

            var items = await query
                .OrderBy(b => b.SortOrder)
                .ThenByDescending(b => b.Id)
                .ToListAsync();

            return _mapper.Map<List<BannerDto>>(items);
        }

        public async Task<BannerDto?> GetByIdAsync(int id)
        {
            var banner = await _context.Banners
                .AsNoTracking()
                .FirstOrDefaultAsync(b => b.Id == id);

            return banner == null ? null : _mapper.Map<BannerDto>(banner);
        }

        public async Task<BannerDto> CreateAsync(CreateBannerDto dto)
        {
            var entity = _mapper.Map<Banner>(dto);
            entity.CreatedAt = DateTime.UtcNow;

            _context.Banners.Add(entity);
            await _context.SaveChangesAsync();

            return _mapper.Map<BannerDto>(entity);
        }

        public async Task<BannerDto?> UpdateAsync(int id, UpdateBannerDto dto)
        {
            var existing = await _context.Banners.FirstOrDefaultAsync(b => b.Id == id);
            if (existing == null)
            {
                return null;
            }

            _mapper.Map(dto, existing);
            await _context.SaveChangesAsync();

            return _mapper.Map<BannerDto>(existing);
        }

        public async Task<bool> DeleteAsync(int id)
        {
            var existing = await _context.Banners.FirstOrDefaultAsync(b => b.Id == id);
            if (existing == null)
            {
                return false;
            }

            _context.Banners.Remove(existing);
            await _context.SaveChangesAsync();
            return true;
        }
    }
}