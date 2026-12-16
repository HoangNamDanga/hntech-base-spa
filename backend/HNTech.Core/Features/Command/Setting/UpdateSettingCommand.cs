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
    public record UpdateSettingCommand(int Id, UpdateSettingDto Request) : IRequest<SettingDto?>;

    public class UpdateSettingHandler : IRequestHandler<UpdateSettingCommand, SettingDto?>
    {
        private readonly ISettingService _settingService;

        public UpdateSettingHandler(ISettingService settingService)
        {
            _settingService = settingService;
        }

        public async Task<SettingDto?> Handle(UpdateSettingCommand request, CancellationToken cancellationToken)
        {
            return await _settingService.UpdateAsync(request.Id, request.Request);
        }
    }
}
