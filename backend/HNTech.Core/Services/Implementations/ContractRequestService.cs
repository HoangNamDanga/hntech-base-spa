using AutoMapper;
using HNTech.Core.Data;
using HNTech.Core.DTOs.ContactRequest;
using HNTech.Core.Entities;
using HNTech.Core.Services.Interfaces;
using Microsoft.EntityFrameworkCore;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Threading.Tasks;

namespace HNTech.Core.Services.Implementations
{
    public class ContractRequestService : IContractRequestService
    {
        private readonly ApplicationDbContext _context;
        private readonly IMapper _mapper;

        public ContractRequestService(ApplicationDbContext context, IMapper mapper)
        {
            _context = context;
            _mapper = mapper;
        }

        public async Task<List<ContactRequestDto>> GetAllAsync(bool? isProcessed = null)
        {
            var query = _context.ContactRequests.AsNoTracking().AsQueryable();

            if (isProcessed.HasValue)
            {
                query = query.Where(x => x.IsProcessed == isProcessed.Value);
            }

            var items = await query
                .OrderByDescending(x => x.SubmittedAt)
                .ThenByDescending(x => x.Id)
                .ToListAsync();

            return _mapper.Map<List<ContactRequestDto>>(items);
        }

        public async Task<ContactRequestDto?> GetByIdAsync(int id)
        {
            var item = await _context.ContactRequests
                .AsNoTracking()
                .FirstOrDefaultAsync(x => x.Id == id);

            return item == null ? null : _mapper.Map<ContactRequestDto>(item);
        }

        public async Task<ContactRequestDto> CreateAsync(CreateContactRequestDto dto)
        {
            var entity = _mapper.Map<ContactRequest>(dto);
            entity.IsProcessed = false;
            entity.SubmittedAt = DateTime.UtcNow;

            _context.ContactRequests.Add(entity);
            await _context.SaveChangesAsync();

            return _mapper.Map<ContactRequestDto>(entity);
        }

        public async Task<ContactRequestDto?> UpdateAsync(int id, UpdateContactRequestDto dto)
        {
            var existing = await _context.ContactRequests.FirstOrDefaultAsync(x => x.Id == id);
            if (existing == null)
            {
                return null;
            }

            _mapper.Map(dto, existing);
            await _context.SaveChangesAsync();

            return _mapper.Map<ContactRequestDto>(existing);
        }

        public async Task<bool> DeleteAsync(int id)
        {
            var existing = await _context.ContactRequests.FirstOrDefaultAsync(x => x.Id == id);
            if (existing == null)
            {
                return false;
            }

            _context.ContactRequests.Remove(existing);
            await _context.SaveChangesAsync();
            return true;
        }
    }
}