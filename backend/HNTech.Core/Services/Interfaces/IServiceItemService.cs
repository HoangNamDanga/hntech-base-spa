using HNTech.Core.DTOs.ServiceItem;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace HNTech.Core.Services.Interfaces
{
    public interface IServiceItemService
    {
        Task<List<ServiceItemDto>> GetListAsync(
            int? categoryId = null,
            string? categorySlug = null,
            string? itemType = null,
            bool? isFeatured = null,
            bool? isActive = true,
            string? search = null,
            CancellationToken cancellationToken = default);

        Task<ServiceItemDto?> GetByIdAsync(int id, CancellationToken cancellationToken = default);
        Task<ServiceItemDto?> GetBySlugAsync(string slug, CancellationToken cancellationToken = default);
        Task<ServiceItemDto> CreateAsync(CreateServiceItemDto dto, CancellationToken cancellationToken = default);
        Task<ServiceItemDto?> UpdateAsync(int id, UpdateServiceItemDto dto, CancellationToken cancellationToken = default);
        Task<bool> DeleteAsync(int id, CancellationToken cancellationToken = default);
    }
}
