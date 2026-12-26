using FluentValidation;
using Healthcare.Application.Appointments.Commands;
using Healthcare.Application.Appointments.Queries;
using Microsoft.AspNetCore.Mvc;

namespace Healthcare.Api.Controllers;

[ApiController]
[Route("api/[controller]")]
public class AppointmentsController : ControllerBase
{
    [HttpGet]
    public async Task<IActionResult> GetAll(
        [FromQuery] GetAppointmentsPagedQuery query,
        [FromServices] GetAppointmentsPagedQueryHandler handler,
        CancellationToken ct)
    {
        return Ok(await handler.HandleAsync(query, ct));
    }

    [HttpPost]
    public async Task<IActionResult> Create(
        [FromBody] CreateAppointmentCommand command,
        [FromServices] IValidator<CreateAppointmentCommand> validator,
        [FromServices] CreateAppointmentCommandHandler handler,
        CancellationToken ct)
    {
        await validator.ValidateAndThrowAsync(command, ct);
        var id = await handler.HandleAsync(command, ct);
        return Created($"/api/appointments/{id}", new { id });
    }

    [HttpPost("{id:int}/cancel")]
    public async Task<IActionResult> Cancel(
        int id,
        [FromBody] CancelAppointmentCommand command,
        [FromServices] CancelAppointmentCommandHandler handler,
        CancellationToken ct)
    {
        await handler.HandleAsync(command with { Id = id }, ct);
        return NoContent();
    }
}