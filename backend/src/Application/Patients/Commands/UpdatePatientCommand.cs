using FluentValidation;
using Healthcare.Application.Common.Interfaces;
using Healthcare.Application.Patients.DTOs;
using Microsoft.EntityFrameworkCore;

namespace Healthcare.Application.Patients.Commands;

public record UpdatePatientCommand(
    int Id,
    string FirstName,
    string LastName,
    DateOnly DateOfBirth,
    string Gender,
    string Phone,
    string? Email,
    string? Address);

public class UpdatePatientCommandValidator : AbstractValidator<UpdatePatientCommand>
{
    public UpdatePatientCommandValidator()
    {
        RuleFor(x => x.Id).GreaterThan(0);
        RuleFor(x => x.FirstName).NotEmpty().MaximumLength(100);
        RuleFor(x => x.LastName).NotEmpty().MaximumLength(100);
        RuleFor(x => x.DateOfBirth).LessThanOrEqualTo(DateOnly.FromDateTime(DateTime.UtcNow));
        RuleFor(x => x.Gender).NotEmpty().MaximumLength(20);
        RuleFor(x => x.Phone).NotEmpty().MaximumLength(30);
        RuleFor(x => x.Email).EmailAddress().When(x => !string.IsNullOrWhiteSpace(x.Email));
        RuleFor(x => x.Address).MaximumLength(300);
    }
}

public class UpdatePatientCommandHandler
{
    private readonly IApplicationDbContext _context;
    public UpdatePatientCommandHandler(IApplicationDbContext context) => _context = context;

    public async Task<PatientDto> HandleAsync(UpdatePatientCommand command, CancellationToken ct = default)
    {
        var patient = await _context.Patients
            .FirstOrDefaultAsync(p => p.Id == command.Id && !p.IsDeleted, ct)
            ?? throw new KeyNotFoundException($"Patient with ID {command.Id} was not found.");

        patient.FirstName = command.FirstName.Trim();
        patient.LastName = command.LastName.Trim();
        patient.DateOfBirth = command.DateOfBirth;
        patient.Gender = command.Gender.Trim();
        patient.Phone = command.Phone.Trim();
        patient.Email = string.IsNullOrWhiteSpace(command.Email) ? null : command.Email.Trim();
        patient.Address = string.IsNullOrWhiteSpace(command.Address) ? null : command.Address.Trim();
        patient.UpdatedAtUtc = DateTime.UtcNow;

        await _context.SaveChangesAsync(ct);

        return new PatientDto(
            patient.Id, patient.MedicalRecordNumber, patient.FirstName, patient.LastName,
            patient.FullName, patient.DateOfBirth, patient.Gender, patient.Phone,
            patient.Email, patient.Address, patient.CreatedAtUtc, patient.UpdatedAtUtc);
    }
}