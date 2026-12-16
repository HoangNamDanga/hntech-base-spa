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
    public record GetSettingsQuery() : IRequest<List<SettingDto>>;

    public class GetSettingsHandler : IRequestHandler<GetSettingsQuery, List<SettingDto>>
    {
        private readonly ISettingService _settingService;

        public GetSettingsHandler(ISettingService settingService)
        {
            _settingService = settingService;
        }

        public async Task<List<SettingDto>> Handle(GetSettingsQuery request, CancellationToken cancellationToken)
        {
            return await _settingService.GetAllAsync();
        }
    }
}
