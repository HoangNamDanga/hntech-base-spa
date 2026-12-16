using HNTech.Core.DTOs.Setting;
using HNTech.Core.Services.Interfaces;
using MediatR;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace HNTech.Core.Features.Command.Setting
{
    public record CreateSettingCommand(CreateSettingDto Request) : IRequest<SettingDto>;

    public class CreateSettingHandler : IRequestHandler<CreateSettingCommand, SettingDto>
    {
        private readonly ISettingService _settingService;

        public CreateSettingHandler(ISettingService settingService)
        {
            _settingService = settingService;
        }

        public async Task<SettingDto> Handle(CreateSettingCommand request, CancellationToken cancellationToken)
        {
            return await _settingService.CreateAsync(request.Request);
        }
    }
}
