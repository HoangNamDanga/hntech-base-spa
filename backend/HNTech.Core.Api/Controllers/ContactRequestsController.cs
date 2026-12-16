using HNTech.Core.DTOs;
using HNTech.Core.DTOs.ContactRequest;
using HNTech.Core.Features.Command.ContactRequest;
using HNTech.Core.Features.Queries.ContactRequest;
using MediatR;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace HNTech.Core.Api.Controllers
{
    [Route("api/[controller]")]
    [ApiController]
    public class ContactRequestsController : ControllerBase
    {
        private readonly IMediator _mediator;

        public ContactRequestsController(IMediator mediator)
        {
            _mediator = mediator;
        }

        // GET: api/contactrequests?isProcessed=false
        [HttpGet]
        [Authorize]
        public async Task<ActionResult<List<ContactRequestDto>>> GetAll([FromQuery] bool? isProcessed = null)
        {
            var result = await _mediator.Send(new GetContactRequestsQuery(isProcessed));
            return Ok(result);
        }

        // GET: api/contactrequests/5
        [HttpGet("{id:int}")]
        [Authorize]
        public async Task<ActionResult<ContactRequestDto>> GetById(int id)
        {
            var result = await _mediator.Send(new GetContactRequestByIdQuery(id));
            if (result is null)
            {
                return NotFound();
            }

            return Ok(result);
        }

        // POST: api/contactrequests
        [HttpPost]
        [AllowAnonymous]
        public async Task<ActionResult<ContactRequestDto>> Create([FromBody] CreateContactRequestDto dto)
        {
            var created = await _mediator.Send(new CreateContactRequestCommand(dto));
            return CreatedAtAction(nameof(GetById), new { id = created.Id }, created);
        }

        // PUT: api/contactrequests/5
        [HttpPut("{id:int}")]
        [Authorize]
        public async Task<ActionResult<ContactRequestDto>> Update(int id, [FromBody] UpdateContactRequestDto dto)
        {
            var updated = await _mediator.Send(new UpdateContactRequestCommand(id, dto));
            if (updated is null)
            {
                return NotFound();
            }

            return Ok(updated);
        }

        // DELETE: api/contactrequests/5
        [HttpDelete("{id:int}")]
        [Authorize]
        public async Task<IActionResult> Delete(int id)
        {
            var deleted = await _mediator.Send(new DeleteContactRequestCommand(id));
            if (!deleted)
            {
                return NotFound();
            }

            return NoContent();
        }
    }
}