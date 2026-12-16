using HNTech.Core.DTOs.Setting;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace HNTech.Core.Services.Interfaces
{
    public interface ISettingService
    {
        Task<List<SettingDto>> GetAllAsync();
        Task<SettingDto?> GetByIdAsync(int id);
        Task<SettingDto?> GetByKeyAsync(string key);
        Task<SettingDto> CreateAsync(CreateSettingDto dto);
        Task<SettingDto?> UpdateAsync(int id, UpdateSettingDto dto);
        Task<bool> DeleteAsync(int id);
    }
}
