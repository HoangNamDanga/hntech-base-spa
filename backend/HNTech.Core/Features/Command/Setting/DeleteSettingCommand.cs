using HNTech.Core.Services.Interfaces;
using MediatR;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace HNTech.Core.Features.Command.Setting
{
    public record DeleteSettingCommand(int Id) : IRequest<bool>;

    public class DeleteSettingHandler : IRequestHandler<DeleteSettingCommand, bool>
    {
        private readonly ISettingService _settingService;

        public DeleteSettingHandler(ISettingService settingService)
        {
            _settingService = settingService;
        }

        public async Task<bool> Handle(DeleteSettingCommand request, CancellationToken cancellationToken)
        {
            return await _settingService.DeleteAsync(request.Id);
        }
    }
}
