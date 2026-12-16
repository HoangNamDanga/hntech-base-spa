using HNTech.Core.DTOs.Banner;
using HNTech.Core.Entities;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace HNTech.Core.Services.Interfaces
{
    public interface IBannerService
    {
        Task<List<BannerDto>> GetAllAsync(bool? isActive = null);
        Task<BannerDto?> GetByIdAsync(int id);
        Task<BannerDto> CreateAsync(CreateBannerDto dto);
        Task<BannerDto?> UpdateAsync(int id, UpdateBannerDto dto);
        Task<bool> DeleteAsync(int id);
    }
}
