using HNTech.Core.DTOs.News;
using HNTech.Core.Features.Command.News;
using HNTech.Core.Features.Queries.News;
using MediatR;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace HNTech.Core.Api.Controllers
{
    [Route("api/[controller]")]
    [ApiController]
    public class NewsController : ControllerBase
    {
        private readonly IMediator _mediator;

        public NewsController(IMediator mediator)
        {
            _mediator = mediator;
        }

        // GET: api/news?isActive=true
        [HttpGet]
        [AllowAnonymous]
        public async Task<ActionResult<List<NewsDto>>> GetAll([FromQuery] bool? isActive = null)
        {
            var result = await _mediator.Send(new GetNewsListQuery(isActive));
            return Ok(result);
        }

        // GET: api/news/5
        [HttpGet("{id:int}")]
        [AllowAnonymous]
        public async Task<ActionResult<NewsDto>> GetById(int id)
        {
            var result = await _mediator.Send(new GetNewsByIdQuery(id));
            if (result is null)
            {
                return NotFound();
            }

            return Ok(result);
        }

        // GET: api/news/slug/tin-tuc-moi-nhat
        [HttpGet("slug/{slug}")]
        [AllowAnonymous]
        public async Task<ActionResult<NewsDto>> GetBySlug(string slug)
        {
            var result = await _mediator.Send(new GetNewsBySlugQuery(slug));
            if (result is null)
            {
                return NotFound();
            }

            return Ok(result);
        }

        // POST: api/news
        [HttpPost]
        [Authorize]
        public async Task<ActionResult<NewsDto>> Create([FromBody] CreateNewsDto dto)
        {
            var created = await _mediator.Send(new CreateNewsCommand(dto));
            return CreatedAtAction(nameof(GetById), new { id = created.Id }, created);
        }

        // PUT: api/news/5
        [HttpPut("{id:int}")]
        [Authorize]
        public async Task<ActionResult<NewsDto>> Update(int id, [FromBody] UpdateNewsDto dto)
        {
            var updated = await _mediator.Send(new UpdateNewsCommand(id, dto));
            if (updated is null)
            {
                return NotFound();
            }

            return Ok(updated);
        }

        // DELETE: api/news/5
        [HttpDelete("{id:int}")]
        [Authorize]
        public async Task<IActionResult> Delete(int id)
        {
            var deleted = await _mediator.Send(new DeleteNewsCommand(id));
            if (!deleted)
            {
                return NotFound();
            }

            return NoContent();
        }
    }
}