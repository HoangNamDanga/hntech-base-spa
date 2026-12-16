using HNTech.Core.DTOs.Setting;
using HNTech.Core.Features.Command.Setting;
using HNTech.Core.Features.Queries.Setting;
using MediatR;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace HNTech.Core.Api.Controllers
{
    [Route("api/[controller]")]
    [ApiController]
    public class SettingsController : ControllerBase
    {
        private readonly IMediator _mediator;

        public SettingsController(IMediator mediator)
        {
            _mediator = mediator;
        }

        // GET: api/settings
        [HttpGet]
        [AllowAnonymous]
        public async Task<ActionResult<List<SettingDto>>> GetAll()
        {
            var result = await _mediator.Send(new GetSettingsQuery());
            return Ok(result);
        }

        // GET: api/settings/5
        [HttpGet("{id:int}")]
        [AllowAnonymous]
        public async Task<ActionResult<SettingDto>> GetById(int id)
        {
            var result = await _mediator.Send(new GetSettingByIdQuery(id));
            if (result is null)
            {
                return NotFound();
            }

            return Ok(result);
        }

        // GET: api/settings/key/Hotline
        [HttpGet("key/{key}")]
        [AllowAnonymous]
        public async Task<ActionResult<SettingDto>> GetByKey(string key)
        {
            var result = await _mediator.Send(new GetSettingByKeyQuery(key));
            if (result is null)
            {
                return NotFound();
            }

            return Ok(result);
        }

        // POST: api/settings
        [HttpPost]
        [Authorize]
        public async Task<ActionResult<SettingDto>> Create([FromBody] CreateSettingDto dto)
        {
            var created = await _mediator.Send(new CreateSettingCommand(dto));
            return CreatedAtAction(nameof(GetById), new { id = created.Id }, created);
        }

        // PUT: api/settings/5
        [HttpPut("{id:int}")]
        [Authorize]
        public async Task<ActionResult<SettingDto>> Update(int id, [FromBody] UpdateSettingDto dto)
        {
            var updated = await _mediator.Send(new UpdateSettingCommand(id, dto));
            if (updated is null)
            {
                return NotFound();
            }

            return Ok(updated);
        }

        // DELETE: api/settings/5
        [HttpDelete("{id:int}")]
        [Authorize]
        public async Task<IActionResult> Delete(int id)
        {
            var deleted = await _mediator.Send(new DeleteSettingCommand(id));
            if (!deleted)
            {
                return NotFound();
            }

            return NoContent();
        }
    }
}