using FluentValidation;
using Healthcare.Api.Middleware;
using Healthcare.Application.Appointments.Commands;
using Healthcare.Application.Appointments.Queries;
using Healthcare.Application.Dashboard;
using Healthcare.Application.Encounters;
using Healthcare.Application.Patients.Commands;
using Healthcare.Application.Patients.Queries;
using Healthcare.Infrastructure;

var builder = WebApplication.CreateBuilder(args);

// Bind to platform-assigned PORT when deployed (keeps local launchSettings port intact)
var port = Environment.GetEnvironmentVariable("PORT");
if (!string.IsNullOrWhiteSpace(port))
{
    builder.WebHost.UseUrls($"http://0.0.0.0:{port}");
}

builder.Services.AddControllers();
builder.Services.AddOpenApi();

// Allow Angular local dev server + live Vercel frontend
builder.Services.AddCors(options =>
{
    options.AddPolicy("AngularClient", policy =>
        policy.WithOrigins(
                "http://localhost:4200",
                "https://clinic-encounter-three.vercel.app"
              )
              .AllowAnyHeader()
              .AllowAnyMethod());
});

// Infrastructure (EF Core + SQL Server)
builder.Services.AddInfrastructure(builder.Configuration);

// FluentValidation validators
builder.Services.AddValidatorsFromAssemblyContaining<CreatePatientCommandValidator>();

// CQRS Handlers
builder.Services.AddScoped<CreatePatientCommandHandler>();
builder.Services.AddScoped<UpdatePatientCommandHandler>();
builder.Services.AddScoped<GetPatientsQueryHandler>();
builder.Services.AddScoped<GetPatientByIdQueryHandler>();
builder.Services.AddScoped<CreateAppointmentCommandHandler>();
builder.Services.AddScoped<CancelAppointmentCommandHandler>();
builder.Services.AddScoped<CreateEncounterCommandHandler>();
builder.Services.AddScoped<GetPatientEncountersQueryHandler>();
builder.Services.AddScoped<GetDashboardQueryHandler>();
builder.Services.AddScoped<GetAppointmentsPagedQueryHandler>();

var app = builder.Build();

app.UseMiddleware<ExceptionHandlingMiddleware>();

if (app.Environment.IsDevelopment())
{
    app.MapOpenApi();
}

app.UseCors("AngularClient");
app.UseAuthorization();

// Quick health check so hitting the API root doesn't return 404
app.MapGet("/", () => Results.Ok(new
{
    service = "ClinicEncounter API",
    status = "running"
}));

app.MapControllers();

app.Run();