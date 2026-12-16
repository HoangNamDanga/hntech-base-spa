using HNTech.Core.DTOs.Products;
using HNTech.Core.Features.Command.Products;

using HNTech.Core.Features.Queries.Products;
using MediatR;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace HNTech.Api.Controllers
{
    [ApiController]
    [Route("api/[controller]")]
    public class ProductsController : ControllerBase
    {
        private readonly IMediator _mediator;

        public ProductsController(IMediator mediator)
        {
            _mediator = mediator;
        }

        // GET: api/products?keyword=...&categoryId=1&isFeatured=true&isActive=true
        [HttpGet]
        [AllowAnonymous]
        public async Task<ActionResult<List<ProductDto>>> GetAll(
            [FromQuery] string? keyword = null,
            [FromQuery] int? categoryId = null,
            [FromQuery] bool? isFeatured = null,
            [FromQuery] bool? isActive = null,
            CancellationToken cancellationToken = default)
        {
            var result = await _mediator.Send(
                new GetAllProductsQuery(keyword, categoryId, isFeatured, isActive),
                cancellationToken);
            return Ok(result);
        }

        // GET: api/products/{id:int}
        [HttpGet("{id:int}")]
        [AllowAnonymous]
        public async Task<ActionResult<ProductDto>> GetById(
            int id,
            CancellationToken cancellationToken = default)
        {
            var result = await _mediator.Send(new GetProductByIdQuery(id), cancellationToken);
            if (result == null)
            {
                return NotFound(new { message = $"Không tìm thấy sản phẩm với Id = {id}." });
            }

            return Ok(result);
        }

        // GET: api/products/by-slug/{slug}
        [HttpGet("by-slug/{slug}")]
        [AllowAnonymous]
        public async Task<ActionResult<ProductDto>> GetBySlug(
            string slug,
            CancellationToken cancellationToken = default)
        {
            var result = await _mediator.Send(new GetProductBySlugQuery(slug), cancellationToken);
            if (result == null)
            {
                return NotFound(new { message = $"Không tìm thấy sản phẩm với slug '{slug}'." });
            }

            return Ok(result);
        }

        // POST: api/products
        [HttpPost]
        [Authorize]
        public async Task<ActionResult<ProductDto>> Create(
            [FromBody] CreateProductDto dto,
            CancellationToken cancellationToken = default)
        {
            try
            {
                var created = await _mediator.Send(new CreateProductCommand(dto), cancellationToken);
                return CreatedAtAction(nameof(GetById), new { id = created.Id }, created);
            }
            catch (InvalidOperationException ex)
            {
                return BadRequest(new { message = ex.Message });
            }
        }

        // PUT: api/products/{id:int}
        [HttpPut("{id:int}")]
        [Authorize]
        public async Task<ActionResult<ProductDto>> Update(
            int id,
            [FromBody] UpdateProductDto dto,
            CancellationToken cancellationToken = default)
        {
            try
            {
                var updated = await _mediator.Send(new UpdateProductCommand(id, dto), cancellationToken);
                if (updated == null)
                {
                    return NotFound(new { message = $"Không tìm thấy sản phẩm với Id = {id}." });
                }

                return Ok(updated);
            }
            catch (InvalidOperationException ex)
            {
                return BadRequest(new { message = ex.Message });
            }
        }

        // DELETE: api/products/{id:int}
        [HttpDelete("{id:int}")]
        [Authorize]
        public async Task<IActionResult> Delete(
            int id,
            CancellationToken cancellationToken = default)
        {
            try
            {
                var deleted = await _mediator.Send(new DeleteProductCommand(id), cancellationToken);
                if (!deleted)
                {
                    return NotFound(new { message = $"Không tìm thấy sản phẩm với Id = {id}." });
                }

                return NoContent();
            }
            catch (InvalidOperationException ex)
            {
                return BadRequest(new { message = ex.Message });
            }
        }
    }
}