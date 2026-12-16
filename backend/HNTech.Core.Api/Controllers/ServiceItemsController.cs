using HNTech.Core.DTOs.ServiceItem;
using HNTech.Core.Features.Command.ServiceItem;
using HNTech.Core.Features.Queries.ServiceItem;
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
    public class ServiceItemsController : ControllerBase
    {
        private readonly IMediator _mediator;

        public ServiceItemsController(IMediator mediator)
        {
            _mediator = mediator;
        }

        [HttpGet]
        public async Task<ActionResult<List<ServiceItemDto>>> GetList(
            [FromQuery] int? categoryId,
            [FromQuery] string? categorySlug,
            [FromQuery] string? itemType,
            [FromQuery] bool? isFeatured,
            [FromQuery] bool? isActive,
            [FromQuery] string? search,
            CancellationToken cancellationToken)
        {
            var query = new GetServiceItemsQuery(
                categoryId,
                categorySlug,
                itemType,
                isFeatured,
                isActive,
                search);

            var result = await _mediator.Send(query, cancellationToken);
            return Ok(result);
        }

        [HttpGet("{id:int}")]
        public async Task<ActionResult<ServiceItemDto>> GetById(int id, CancellationToken cancellationToken)
        {
            var result = await _mediator.Send(new GetServiceItemByIdQuery(id), cancellationToken);
            return result == null ? NotFound() : Ok(result);
        }

        [HttpGet("slug/{slug}")]
        public async Task<ActionResult<ServiceItemDto>> GetBySlug(string slug, CancellationToken cancellationToken)
        {
            var result = await _mediator.Send(new GetServiceItemBySlugQuery(slug), cancellationToken);
            return result == null ? NotFound() : Ok(result);
        }

        [HttpPost]
        [Authorize]
        public async Task<ActionResult<ServiceItemDto>> Create([FromBody] CreateServiceItemDto request, CancellationToken cancellationToken)
        {
            var created = await _mediator.Send(new CreateServiceItemCommand(request), cancellationToken);
            return CreatedAtAction(nameof(GetById), new { id = created.Id }, created);
        }

        [HttpPut("{id:int}")]
        [Authorize]
        public async Task<ActionResult<ServiceItemDto>> Update(int id, [FromBody] UpdateServiceItemDto request, CancellationToken cancellationToken)
        {
            var updated = await _mediator.Send(new UpdateServiceItemCommand(id, request), cancellationToken);
            return updated == null ? NotFound() : Ok(updated);
        }

        [HttpDelete("{id:int}")]
        [Authorize]
        public async Task<IActionResult> Delete(int id, CancellationToken cancellationToken)
        {
            var deleted = await _mediator.Send(new DeleteServiceItemCommand(id), cancellationToken);
            return deleted ? NoContent() : NotFound();
        }
    }
}
