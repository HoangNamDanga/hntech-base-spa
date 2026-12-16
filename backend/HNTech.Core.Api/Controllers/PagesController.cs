using HNTech.Core.DTOs.Page;
using HNTech.Core.Features.Command.Page;
using HNTech.Core.Features.Queries.Page;
using MediatR;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace HNTech.Core.Api.Controllers
{
    [Route("api/[controller]")]
    [ApiController]
    public class PagesController : ControllerBase
    {
        private readonly IMediator _mediator;

        public PagesController(IMediator mediator)
        {
            _mediator = mediator;
        }

        // GET: api/pages?isActive=true
        [HttpGet]
        [AllowAnonymous]
        public async Task<ActionResult<List<PageDto>>> GetAll([FromQuery] bool? isActive = null)
        {
            var result = await _mediator.Send(new GetPagesQuery(isActive));
            return Ok(result);
        }

        // GET: api/pages/5
        [HttpGet("{id:int}")]
        [AllowAnonymous]
        public async Task<ActionResult<PageDto>> GetById(int id)
        {
            var result = await _mediator.Send(new GetPageByIdQuery(id));
            if (result is null)
            {
                return NotFound();
            }

            return Ok(result);
        }

        // GET: api/pages/slug/gioi-thieu
        [HttpGet("slug/{slug}")]
        [AllowAnonymous]
        public async Task<ActionResult<PageDto>> GetBySlug(string slug)
        {
            var result = await _mediator.Send(new GetPageBySlugQuery(slug));
            if (result is null)
            {
                return NotFound();
            }

            return Ok(result);
        }

        // POST: api/pages
        [HttpPost]
        [Authorize]
        public async Task<ActionResult<PageDto>> Create([FromBody] CreatePageDto dto)
        {
            var created = await _mediator.Send(new CreatePageCommand(dto));
            return CreatedAtAction(nameof(GetById), new { id = created.Id }, created);
        }

        // PUT: api/pages/5
        [HttpPut("{id:int}")]
        [Authorize]
        public async Task<ActionResult<PageDto>> Update(int id, [FromBody] UpdatePageDto dto)
        {
            var updated = await _mediator.Send(new UpdatePageCommand(id, dto));
            if (updated is null)
            {
                return NotFound();
            }

            return Ok(updated);
        }

        // DELETE: api/pages/5
        [HttpDelete("{id:int}")]
        [Authorize]
        public async Task<IActionResult> Delete(int id)
        {
            var deleted = await _mediator.Send(new DeletePageCommand(id));
            if (!deleted)
            {
                return NotFound();
            }

            return NoContent();
        }
    }
}