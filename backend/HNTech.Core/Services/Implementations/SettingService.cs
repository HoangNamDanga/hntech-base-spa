using AutoMapper;
using HNTech.Core.AgencyMaster.API.HNTechEdu.Core.Infrastructure;
using HNTech.Core.Data;
using HNTech.Core.DTOs.Setting;
using HNTech.Core.Entities;
using HNTech.Core.Exceptions;
using HNTech.Core.Services.Interfaces;
using Microsoft.EntityFrameworkCore;
using System.Collections.Generic;
using System.Linq;
using System.Threading.Tasks;

namespace HNTech.Core.Services.Implementations
{
    public class SettingService : ISettingService
    {
        private readonly ApplicationDbContext _context;
        private readonly IMapper _mapper;

        public SettingService(ApplicationDbContext context, IMapper mapper)
        {
            _context = context;
            _mapper = mapper;
        }

        public async Task<List<SettingDto>> GetAllAsync()
        {
            var items = await _context.Settings
                .AsNoTracking()
                .OrderBy(x => x.Key)
                .ToListAsync();

            return _mapper.Map<List<SettingDto>>(items);
        }

        public async Task<SettingDto?> GetByIdAsync(int id)
        {
            var item = await _context.Settings
                .AsNoTracking()
                .FirstOrDefaultAsync(x => x.Id == id);

            return item == null ? null : _mapper.Map<SettingDto>(item);
        }

        public async Task<SettingDto?> GetByKeyAsync(string key)
        {
            var normalizedKey = key.Trim();
            var item = await _context.Settings
                .AsNoTracking()
                .FirstOrDefaultAsync(x => x.Key.ToLower() == normalizedKey.ToLower());

            return item == null ? null : _mapper.Map<SettingDto>(item);
        }

        public async Task<SettingDto> CreateAsync(CreateSettingDto dto)
        {
            var normalizedKey = dto.Key.Trim();
            var exists = await _context.Settings
                .AnyAsync(x => x.Key.ToLower() == normalizedKey.ToLower());

            if (exists)
            {
                throw new BaseException($"Setting với key '{dto.Key}' đã tồn tại.");
            }

            var entity = _mapper.Map<Setting>(dto);
            entity.Key = normalizedKey;

            _context.Settings.Add(entity);
            await _context.SaveChangesAsync();

            return _mapper.Map<SettingDto>(entity);
        }

        public async Task<SettingDto?> UpdateAsync(int id, UpdateSettingDto dto)
        {
            var existing = await _context.Settings.FirstOrDefaultAsync(x => x.Id == id);
            if (existing == null)
            {
                return null;
            }

            var normalizedKey = dto.Key.Trim();
            var exists = await _context.Settings
                .AnyAsync(x => x.Id != id && x.Key.ToLower() == normalizedKey.ToLower());

            if (exists)
            {
                throw new BaseException($"Setting với key '{dto.Key}' đã tồn tại.");
            }

            _mapper.Map(dto, existing);
            existing.Key = normalizedKey;

            await _context.SaveChangesAsync();

            return _mapper.Map<SettingDto>(existing);
        }

        public async Task<bool> DeleteAsync(int id)
        {
            var existing = await _context.Settings.FirstOrDefaultAsync(x => x.Id == id);
            if (existing == null)
            {
                return false;
            }

            _context.Settings.Remove(existing);
            await _context.SaveChangesAsync();
            return true;
        }
    }
}