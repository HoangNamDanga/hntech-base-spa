using AutoMapper;
using HNTech.Core.Data;
using HNTech.Core.DTOs.Notifications;
using HNTech.Core.Entities;
using HNTech.Core.Exceptions;
using HNTech.Core.Services.Interfaces;
using MediatR;
using Microsoft.EntityFrameworkCore;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Threading;
using System.Threading.Tasks;

namespace HNTech.Core.Services.Implementations
{
    public class NotificationService : INotificationService
    {
        private readonly ApplicationDbContext _context;
        private readonly IMapper _mapper;
        private readonly INotificationRealtimePublisher _realtimePublisher;

        public NotificationService(
            ApplicationDbContext context,
            IMapper mapper,
            INotificationRealtimePublisher realtimePublisher)
        {
            _context = context;
            _mapper = mapper;
            _realtimePublisher = realtimePublisher;
        }

        public async Task<List<NotificationDto>> GetAllAsync(
            bool? unreadOnly = null,
            int take = 30,
            CancellationToken cancellationToken = default)
        {
            var safeTake = Math.Clamp(take, 1, 100);
            var query = _context.Notifications.AsNoTracking().AsQueryable();

            if (unreadOnly == true)
            {
                query = query.Where(x => !x.IsRead);
            }

            var items = await query
                .OrderByDescending(x => x.CreatedAt)
                .ThenByDescending(x => x.Id)
                .Take(safeTake)
                .ToListAsync(cancellationToken);

            return _mapper.Map<List<NotificationDto>>(items);
        }

        public async Task<NotificationDto?> GetByIdAsync(
            int id,
            CancellationToken cancellationToken = default)
        {
            var item = await _context.Notifications
                .AsNoTracking()
                .FirstOrDefaultAsync(x => x.Id == id, cancellationToken);

            return item == null ? null : _mapper.Map<NotificationDto>(item);
        }

        public async Task<NotificationDto> CreateAsync(
            CreateNotificationDto dto,
            CancellationToken cancellationToken = default)
        {
            if (string.IsNullOrWhiteSpace(dto.Title))
            {
                throw new BaseException("Tiêu đề thông báo không được để trống.");
            }

            var entity = _mapper.Map<Notification>(dto);
            entity.Title = dto.Title.Trim();
            entity.Body = string.IsNullOrWhiteSpace(dto.Body) ? null : dto.Body.Trim();
            entity.Href = string.IsNullOrWhiteSpace(dto.Href) ? null : dto.Href.Trim();
            entity.Audience = string.IsNullOrWhiteSpace(dto.Audience) ? "Admin" : dto.Audience.Trim();
            entity.IsRead = false;
            entity.CreatedAt = DateTime.UtcNow;

            _context.Notifications.Add(entity);
            await _context.SaveChangesAsync(cancellationToken);

            var result = _mapper.Map<NotificationDto>(entity);

            try
            {
                await _realtimePublisher.PublishCreatedAsync(result, cancellationToken);
            }
            catch
            {
                // Bỏ qua lỗi đẩy realtime để không làm fail giao dịch đã lưu DB
            }

            return result;
        }

        public async Task<bool> MarkAsReadAsync(
            int id,
            CancellationToken cancellationToken = default)
        {
            var existing = await _context.Notifications
                .FirstOrDefaultAsync(x => x.Id == id, cancellationToken);

            if (existing == null)
            {
                return false;
            }

            if (!existing.IsRead)
            {
                existing.IsRead = true;
                await _context.SaveChangesAsync(cancellationToken);
            }

            return true;
        }

        public async Task<int> MarkAllAsReadAsync(
            CancellationToken cancellationToken = default)
        {
            return await _context.Notifications
                .Where(x => !x.IsRead)
                .ExecuteUpdateAsync(
                    setters => setters.SetProperty(x => x.IsRead, true),
                    cancellationToken);
        }

        public async Task<bool> DeleteAsync(
            int id,
            CancellationToken cancellationToken = default)
        {
            var existing = await _context.Notifications
                .FirstOrDefaultAsync(x => x.Id == id, cancellationToken);

            if (existing == null)
            {
                return false;
            }

            _context.Notifications.Remove(existing);
            await _context.SaveChangesAsync(cancellationToken);
            return true;
        }
    }
}
