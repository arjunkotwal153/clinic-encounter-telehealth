using Healthcare.Application.Dashboard;
using Microsoft.AspNetCore.Mvc;

namespace Healthcare.Api.Controllers;

[ApiController]
[Route("api/[controller]")]
public class DashboardController : ControllerBase
{
    [HttpGet]
    public async Task<IActionResult> Get(
        [FromServices] GetDashboardQueryHandler handler,
        CancellationToken ct)
    {
        return Ok(await handler.HandleAsync(ct));
    }
}