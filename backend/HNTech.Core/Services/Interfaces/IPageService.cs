using HNTech.Core.DTOs.Page;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace HNTech.Core.Services.Interfaces
{
    public interface IPageService
    {
        Task<List<PageDto>> GetAllAsync(bool? isActive = null);
        Task<PageDto?> GetByIdAsync(int id);
        Task<PageDto?> GetBySlugAsync(string slug);
        Task<PageDto> CreateAsync(CreatePageDto dto);
        Task<PageDto?> UpdateAsync(int id, UpdatePageDto dto);
        Task<bool> DeleteAsync(int id);
    }
}
