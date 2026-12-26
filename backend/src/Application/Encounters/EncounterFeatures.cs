using FluentValidation;
using Healthcare.Application.Common.Interfaces;
using Healthcare.Domain.Entities;
using Microsoft.EntityFrameworkCore;

namespace Healthcare.Application.Encounters;

public record EncounterDto(
    int Id,
    int PatientId,
    string PatientName,
    int ProviderId,
    string ProviderName,
    int? AppointmentId,
    DateTime EncounterDateUtc,
    string ChiefComplaint,
    string ClinicalNotes,
    DateTime CreatedAtUtc);

public record CreateEncounterCommand(
    int PatientId,
    int ProviderId,
    int? AppointmentId,
    DateTime EncounterDateUtc,
    string ChiefComplaint,
    string ClinicalNotes);

public class CreateEncounterCommandValidator : AbstractValidator<CreateEncounterCommand>
{
    public CreateEncounterCommandValidator()
    {
        RuleFor(x => x.PatientId).GreaterThan(0);
        RuleFor(x => x.ProviderId).GreaterThan(0);
        RuleFor(x => x.ChiefComplaint).NotEmpty().MaximumLength(300);
        RuleFor(x => x.ClinicalNotes).NotEmpty();
    }
}

public class CreateEncounterCommandHandler
{
    private readonly IApplicationDbContext _context;
    public CreateEncounterCommandHandler(IApplicationDbContext context) => _context = context;

    public async Task<int> HandleAsync(CreateEncounterCommand command, CancellationToken ct = default)
    {
        var patientExists = await _context.Patients.AnyAsync(p => p.Id == command.PatientId && !p.IsDeleted, ct);
        if (!patientExists)
            throw new KeyNotFoundException($"Patient {command.PatientId} does not exist.");

        if (command.AppointmentId.HasValue)
        {
            var apptValid = await _context.Appointments.AnyAsync(
                a => a.Id == command.AppointmentId.Value && a.PatientId == command.PatientId && !a.IsDeleted, ct);
            if (!apptValid)
                throw new InvalidOperationException("Linked appointment does not exist for this patient.");
        }

        var encounter = new Encounter
        {
            PatientId = command.PatientId,
            ProviderId = command.ProviderId,
            AppointmentId = command.AppointmentId,
            EncounterDateUtc = command.EncounterDateUtc,
            ChiefComplaint = command.ChiefComplaint.Trim(),
            ClinicalNotes = command.ClinicalNotes.Trim()
        };

        _context.Encounters.Add(encounter);
        await _context.SaveChangesAsync(ct);
        return encounter.Id;
    }
}

public record GetPatientEncountersQuery(int PatientId);

public class GetPatientEncountersQueryHandler
{
    private readonly IApplicationDbContext _context;
    public GetPatientEncountersQueryHandler(IApplicationDbContext context) => _context = context;

    public async Task<IReadOnlyList<EncounterDto>> HandleAsync(GetPatientEncountersQuery query, CancellationToken ct = default)
    {
        return await _context.Encounters
            .AsNoTracking()
            .Where(e => e.PatientId == query.PatientId && !e.IsDeleted)
            .OrderByDescending(e => e.EncounterDateUtc)
            .Select(e => new EncounterDto(
                e.Id, e.PatientId, e.Patient.FirstName + " " + e.Patient.LastName,
                e.ProviderId, e.Provider.FullName, e.AppointmentId,
                e.EncounterDateUtc, e.ChiefComplaint, e.ClinicalNotes, e.CreatedAtUtc))
            .ToListAsync(ct);
    }
}