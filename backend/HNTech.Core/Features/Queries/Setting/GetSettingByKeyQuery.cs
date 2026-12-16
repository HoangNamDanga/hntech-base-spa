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
    public record GetSettingByKeyQuery(string Key) : IRequest<SettingDto?>;

    public class GetSettingByKeyHandler : IRequestHandler<GetSettingByKeyQuery, SettingDto?>
    {
        private readonly ISettingService _settingService;

        public GetSettingByKeyHandler(ISettingService settingService)
        {
            _settingService = settingService;
        }

        public async Task<SettingDto?> Handle(GetSettingByKeyQuery request, CancellationToken cancellationToken)
        {
            return await _settingService.GetByKeyAsync(request.Key);
        }
    }
}
