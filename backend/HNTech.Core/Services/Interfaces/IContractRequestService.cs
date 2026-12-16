using HNTech.Core.DTOs.ContactRequest;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace HNTech.Core.Services.Interfaces
{
    public interface IContractRequestService
    {
        Task<List<ContactRequestDto>> GetAllAsync(bool? isProcessed = null);
        Task<ContactRequestDto?> GetByIdAsync(int id);
        Task<ContactRequestDto> CreateAsync(CreateContactRequestDto dto);
        Task<ContactRequestDto?> UpdateAsync(int id, UpdateContactRequestDto dto);
        Task<bool> DeleteAsync(int id);
    }
}
