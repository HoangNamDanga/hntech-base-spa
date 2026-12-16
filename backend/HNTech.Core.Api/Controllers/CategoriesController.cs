using HNTech.Core.DTOs.Category;
using HNTech.Core.Features.Command.Categoies;

using HNTech.Core.Features.Queries.Categoies;
using MediatR;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using System.Collections.Generic;
using System.Threading;
using System.Threading.Tasks;

namespace HNTech.API.Controllers
{
    [ApiController]
    [Route("api/[controller]")]
    public class CategoriesController : ControllerBase
    {
        private readonly IMediator _mediator;

        public CategoriesController(IMediator mediator)
        {
            _mediator = mediator;
        }

        [HttpGet]
        public async Task<ActionResult<List<CategoryDto>>> GetAll(
            [FromQuery] bool? isActive,
            [FromQuery] string? categoryType,
            CancellationToken cancellationToken)
        {
            var result = await _mediator.Send(new GetCategoriesQuery(isActive, categoryType), cancellationToken);
            return Ok(result);
        }

        [HttpGet("{id:int}")]
        public async Task<ActionResult<CategoryDto>> GetById(int id, CancellationToken cancellationToken)
        {
            var result = await _mediator.Send(new GetCategoryByIdQuery(id), cancellationToken);
            return result == null ? NotFound() : Ok(result);
        }

        [HttpGet("slug/{slug}")]
        public async Task<ActionResult<CategoryDto>> GetBySlug(string slug, CancellationToken cancellationToken)
        {
            var result = await _mediator.Send(new GetCategoryBySlugQuery(slug), cancellationToken);
            return result == null ? NotFound() : Ok(result);
        }

        [HttpPost]
        [Authorize]
        public async Task<ActionResult<CategoryDto>> Create([FromBody] CreateCategoryDto request, CancellationToken cancellationToken)
        {
            var created = await _mediator.Send(new CreateCategoryCommand(request), cancellationToken);
            return CreatedAtAction(nameof(GetById), new { id = created.Id }, created);
        }

        [HttpPut("{id:int}")]
        [Authorize]
        public async Task<ActionResult<CategoryDto>> Update(int id, [FromBody] UpdateCategoryDto request, CancellationToken cancellationToken)
        {
            var updated = await _mediator.Send(new UpdateCategoryCommand(id, request), cancellationToken);
            return updated == null ? NotFound() : Ok(updated);
        }

        [HttpDelete("{id:int}")]
        [Authorize]
        public async Task<IActionResult> Delete(int id, CancellationToken cancellationToken)
        {
            var deleted = await _mediator.Send(new DeleteCategoryCommand(id), cancellationToken);
            return deleted ? NoContent() : NotFound();
        }
    }
}
