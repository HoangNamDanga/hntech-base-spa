using HNTech.Core.DTOs.Orders;
using HNTech.Core.Entities;
using HNTech.Core.Features.Command.Orders;
using HNTech.Core.Features.Queries.Orders;
using MediatR;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace HNTech.Api.Controllers
{
    [ApiController]
    [Route("api/[controller]")]
    public class OrdersController : ControllerBase
    {
        private readonly IMediator _mediator;

        public OrdersController(IMediator mediator)
        {
            _mediator = mediator;
        }

        // GET: api/orders?keyword=...&status=Pending&paymentStatus=Unpaid&userId=1
        [HttpGet]
        [Authorize]
        public async Task<ActionResult<List<OrderDto>>> GetAll(
            [FromQuery] string? keyword = null,
            [FromQuery] OrderStatus? status = null,
            [FromQuery] PaymentStatus? paymentStatus = null,
            [FromQuery] int? userId = null,
            CancellationToken cancellationToken = default)
        {
            var result = await _mediator.Send(
                new GetAllOrdersQuery(keyword, status, paymentStatus, userId),
                cancellationToken);
            return Ok(result);
        }

        // GET: api/orders/{id:int}
        [HttpGet("{id:int}")]
        [Authorize]
        public async Task<ActionResult<OrderDto>> GetById(
            int id,
            CancellationToken cancellationToken = default)
        {
            var result = await _mediator.Send(new GetOrderByIdQuery(id), cancellationToken);
            if (result == null)
            {
                return NotFound(new { message = $"Không tìm thấy đơn hàng với Id = {id}." });
            }

            return Ok(result);
        }

        // GET: api/orders/by-code/{orderCode}
        [HttpGet("by-code/{orderCode}")]
        [AllowAnonymous]
        public async Task<ActionResult<OrderDto>> GetByCode(
            string orderCode,
            CancellationToken cancellationToken = default)
        {
            var result = await _mediator.Send(new GetOrderByCodeQuery(orderCode), cancellationToken);
            if (result == null)
            {
                return NotFound(new { message = $"Không tìm thấy đơn hàng với mã '{orderCode}'." });
            }

            return Ok(result);
        }

        // POST: api/orders (Khách đặt hàng)
        [HttpPost]
        [AllowAnonymous]
        public async Task<ActionResult<OrderDto>> Create(
            [FromBody] CreateOrderDto dto,
            CancellationToken cancellationToken = default)
        {
            try
            {
                var created = await _mediator.Send(new CreateOrderCommand(dto), cancellationToken);
                return CreatedAtAction(nameof(GetById), new { id = created.Id }, created);
            }
            catch (InvalidOperationException ex)
            {
                return BadRequest(new { message = ex.Message });
            }
        }

        // PATCH/PUT: api/orders/{id:int}/status (Admin cập nhật trạng thái đơn / thanh toán)
        [HttpPut("{id:int}/status")]
        [Authorize]
        public async Task<ActionResult<OrderDto>> UpdateStatus(
            int id,
            [FromBody] UpdateOrderStatusDto dto,
            CancellationToken cancellationToken = default)
        {
            try
            {
                var updated = await _mediator.Send(new UpdateOrderStatusCommand(id, dto), cancellationToken);
                if (updated == null)
                {
                    return NotFound(new { message = $"Không tìm thấy đơn hàng với Id = {id}." });
                }

                return Ok(updated);
            }
            catch (InvalidOperationException ex)
            {
                return BadRequest(new { message = ex.Message });
            }
        }

        // POST: api/orders/{id:int}/cancel
        [HttpPost("{id:int}/cancel")]
        [Authorize]
        public async Task<IActionResult> Cancel(
            int id,
            CancellationToken cancellationToken = default)
        {
            try
            {
                var cancelled = await _mediator.Send(new CancelOrderCommand(id), cancellationToken);
                if (!cancelled)
                {
                    return NotFound(new { message = $"Không tìm thấy đơn hàng với Id = {id}." });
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