using FluentValidation;
using Healthcare.Api.Middleware;
using Healthcare.Application.Appointments.Commands;
using Healthcare.Application.Dashboard;
using Healthcare.Application.Encounters;
using Healthcare.Application.Patients.Commands;
using Healthcare.Application.Patients.Queries;
using Healthcare.Infrastructure;
using Healthcare.Application.Appointments.Queries;

var builder = WebApplication.CreateBuilder(args);

builder.Services.AddControllers();
builder.Services.AddOpenApi();

// Allow Angular dev server (http://localhost:4200)
builder.Services.AddCors(options =>
{
    options.AddPolicy("AngularClient", policy =>
        policy.WithOrigins("http://localhost:4200")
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
app.MapControllers();

app.Run();