using HNTech.Core.DTOs.News;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace HNTech.Core.Services.Interfaces
{
    public interface INewsService
    {
        Task<List<NewsDto>> GetAllAsync(bool? isActive = null);
        Task<NewsDto?> GetByIdAsync(int id);
        Task<NewsDto?> GetBySlugAsync(string slug);
        Task<NewsDto> CreateAsync(CreateNewsDto dto);
        Task<NewsDto?> UpdateAsync(int id, UpdateNewsDto dto);
        Task<bool> DeleteAsync(int id);
    }
}
