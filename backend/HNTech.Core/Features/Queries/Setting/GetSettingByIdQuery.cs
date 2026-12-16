using HNTech.Core.DTOs.Setting;
using HNTech.Core.Services.Interfaces;
using MediatR;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace HNTech.Core.Features.Queries.Setting
{
    public record GetSettingByIdQuery(int Id) : IRequest<SettingDto?>;

    public class GetSettingByIdHandler : IRequestHandler<GetSettingByIdQuery, SettingDto?>
    {
        private readonly ISettingService _settingService;

        public GetSettingByIdHandler(ISettingService settingService)
        {
            _settingService = settingService;
        }

        public async Task<SettingDto?> Handle(GetSettingByIdQuery request, CancellationToken cancellationToken)
        {
            return await _settingService.GetByIdAsync(request.Id);
        }
    }
}
