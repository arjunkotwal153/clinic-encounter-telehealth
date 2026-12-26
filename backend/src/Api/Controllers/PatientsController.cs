using FluentValidation;
using Healthcare.Application.Patients.Commands;
using Healthcare.Application.Patients.Queries;
using Microsoft.AspNetCore.Mvc;

namespace Healthcare.Api.Controllers;

[ApiController]
[Route("api/[controller]")]
public class PatientsController : ControllerBase
{
    [HttpGet]
    public async Task<IActionResult> GetAll(
        [FromQuery] GetPatientsQuery query,
        [FromServices] GetPatientsQueryHandler handler,
        CancellationToken ct)
    {
        var result = await handler.HandleAsync(query, ct);
        return Ok(result);
    }

    [HttpGet("{id:int}")]
    public async Task<IActionResult> GetById(
        int id,
        [FromServices] GetPatientByIdQueryHandler handler,
        CancellationToken ct)
    {
        var result = await handler.HandleAsync(new GetPatientByIdQuery(id), ct);
        return result is null ? NotFound(new { message = $"Patient {id} not found." }) : Ok(result);
    }

    [HttpPost]
    public async Task<IActionResult> Create(
        [FromBody] CreatePatientCommand command,
        [FromServices] IValidator<CreatePatientCommand> validator,
        [FromServices] CreatePatientCommandHandler handler,
        CancellationToken ct)
    {
        await validator.ValidateAndThrowAsync(command, ct);
        var created = await handler.HandleAsync(command, ct);
        return CreatedAtAction(nameof(GetById), new { id = created.Id }, created);
    }

    [HttpPut("{id:int}")]
    public async Task<IActionResult> Update(
        int id,
        [FromBody] UpdatePatientCommand command,
        [FromServices] IValidator<UpdatePatientCommand> validator,
        [FromServices] UpdatePatientCommandHandler handler,
        CancellationToken ct)
    {
        var cmd = command with { Id = id };
        await validator.ValidateAndThrowAsync(cmd, ct);
        var updated = await handler.HandleAsync(cmd, ct);
        return Ok(updated);
    }
}