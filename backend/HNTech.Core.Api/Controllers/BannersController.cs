using HNTech.Core.DTOs;
using HNTech.Core.DTOs.Banner;
using HNTech.Core.Features.Command.Banner;
using HNTech.Core.Features.Queries.Banner;
using MediatR;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace HNTech.Core.Api.Controllers
{
    [Route("api/[controller]")]
    [ApiController]
    public class BannersController : ControllerBase
    {
        private readonly IMediator _mediator;

        public BannersController(IMediator mediator)
        {
            _mediator = mediator;
        }

        // GET: api/banners?isActive=true
        [HttpGet]
        [AllowAnonymous]
        public async Task<ActionResult<List<BannerDto>>> GetAll([FromQuery] bool? isActive = null)
        {
            var result = await _mediator.Send(new GetBannersQuery(isActive));
            return Ok(result);
        }

        // GET: api/banners/5
        [HttpGet("{id:int}")]
        [AllowAnonymous]
        public async Task<ActionResult<BannerDto>> GetById(int id)
        {
            var result = await _mediator.Send(new GetBannerByIdQuery(id));
            if (result is null)
            {
                return NotFound();
            }

            return Ok(result);
        }

        // POST: api/banners
        [HttpPost]
        [Authorize]
        public async Task<ActionResult<BannerDto>> Create([FromBody] CreateBannerDto dto)
        {
            var created = await _mediator.Send(new CreateBannerCommand(dto));
            return CreatedAtAction(nameof(GetById), new { id = created.Id }, created);
        }

        // PUT: api/banners/5
        [HttpPut("{id:int}")]
        [Authorize]
        public async Task<ActionResult<BannerDto>> Update(int id, [FromBody] UpdateBannerDto dto)
        {
            var updated = await _mediator.Send(new UpdateBannerCommand(id, dto));
            if (updated is null)
            {
                return NotFound();
            }

            return Ok(updated);
        }

        // DELETE: api/banners/5
        [HttpDelete("{id:int}")]
        [Authorize]
        public async Task<IActionResult> Delete(int id)
        {
            var deleted = await _mediator.Send(new DeleteBannerCommand(id));
            if (!deleted)
            {
                return NotFound();
            }

            return NoContent();
        }
    }
}