using FluentValidation;
using Healthcare.Application.Common.Interfaces;
using Healthcare.Domain.Constants;
using Healthcare.Domain.Entities;
using Microsoft.EntityFrameworkCore;

namespace Healthcare.Application.Appointments.Commands;

public record CreateAppointmentCommand(
    int PatientId,
    int ProviderId,
    DateTime StartTimeUtc,
    DateTime EndTimeUtc,
    string ReasonForVisit);

public class CreateAppointmentCommandValidator : AbstractValidator<CreateAppointmentCommand>
{
    public CreateAppointmentCommandValidator()
    {
        RuleFor(x => x.PatientId).GreaterThan(0);
        RuleFor(x => x.ProviderId).GreaterThan(0);
        RuleFor(x => x.EndTimeUtc).GreaterThan(x => x.StartTimeUtc)
            .WithMessage("End time must be after start time.");
        RuleFor(x => x.ReasonForVisit).NotEmpty().MaximumLength(500);
    }
}

public class CreateAppointmentCommandHandler
{
    private readonly IApplicationDbContext _context;
    public CreateAppointmentCommandHandler(IApplicationDbContext context) => _context = context;

    public async Task<int> HandleAsync(CreateAppointmentCommand command, CancellationToken ct = default)
    {
        var patientExists = await _context.Patients.AnyAsync(p => p.Id == command.PatientId && !p.IsDeleted, ct);
        if (!patientExists)
            throw new KeyNotFoundException($"Patient {command.PatientId} does not exist.");

        var providerExists = await _context.Providers.AnyAsync(p => p.Id == command.ProviderId && p.IsActive, ct);
        if (!providerExists)
            throw new KeyNotFoundException($"Provider {command.ProviderId} does not exist.");

        var hasConflict = await _context.Appointments.AnyAsync(a =>
            !a.IsDeleted &&
            a.ProviderId == command.ProviderId &&
            a.Status != AppointmentStatus.Cancelled &&
            a.StartTimeUtc < command.EndTimeUtc &&
            a.EndTimeUtc > command.StartTimeUtc, ct);

        if (hasConflict)
            throw new InvalidOperationException("This provider already has a conflicting appointment in that time slot.");

        var appointment = new Appointment
        {
            PatientId = command.PatientId,
            ProviderId = command.ProviderId,
            StartTimeUtc = command.StartTimeUtc,
            EndTimeUtc = command.EndTimeUtc,
            Status = AppointmentStatus.Scheduled,
            ReasonForVisit = command.ReasonForVisit.Trim()
        };

        _context.Appointments.Add(appointment);
        await _context.SaveChangesAsync(ct);
        return appointment.Id;
    }
}

public record CancelAppointmentCommand(int Id, string? CancellationReason);

public class CancelAppointmentCommandHandler
{
    private readonly IApplicationDbContext _context;
    public CancelAppointmentCommandHandler(IApplicationDbContext context) => _context = context;

    public async Task HandleAsync(CancelAppointmentCommand command, CancellationToken ct = default)
    {
        var appt = await _context.Appointments
            .FirstOrDefaultAsync(a => a.Id == command.Id && !a.IsDeleted, ct)
            ?? throw new KeyNotFoundException($"Appointment {command.Id} was not found.");

        appt.Status = AppointmentStatus.Cancelled;
        appt.CancellationReason = string.IsNullOrWhiteSpace(command.CancellationReason) ? null : command.CancellationReason.Trim();
        appt.UpdatedAtUtc = DateTime.UtcNow;

        await _context.SaveChangesAsync(ct);
    }
}