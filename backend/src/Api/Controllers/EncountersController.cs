using FluentValidation;
using Healthcare.Application.Encounters;
using Microsoft.AspNetCore.Mvc;

namespace Healthcare.Api.Controllers;

[ApiController]
[Route("api/[controller]")]
public class EncountersController : ControllerBase
{
    [HttpGet("patient/{patientId:int}")]
    public async Task<IActionResult> GetByPatient(
        int patientId,
        [FromServices] GetPatientEncountersQueryHandler handler,
        CancellationToken ct)
    {
        var result = await handler.HandleAsync(new GetPatientEncountersQuery(patientId), ct);
        return Ok(result);
    }

    [HttpPost]
    public async Task<IActionResult> Create(
        [FromBody] CreateEncounterCommand command,
        [FromServices] IValidator<CreateEncounterCommand> validator,
        [FromServices] CreateEncounterCommandHandler handler,
        CancellationToken ct)
    {
        await validator.ValidateAndThrowAsync(command, ct);
        var id = await handler.HandleAsync(command, ct);
        return Created($"/api/encounters/{id}", new { id });
    }
}