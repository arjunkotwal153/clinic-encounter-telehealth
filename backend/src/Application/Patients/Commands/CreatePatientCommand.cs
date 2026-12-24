using FluentValidation;
using Healthcare.Application.Common.Interfaces;
using Healthcare.Application.Patients.DTOs;
using Healthcare.Domain.Entities;
using Microsoft.EntityFrameworkCore;

namespace Healthcare.Application.Patients.Commands;

// 1. The Command (input data for a write operation)
public record CreatePatientCommand(
    string MedicalRecordNumber,
    string FirstName,
    string LastName,
    DateOnly DateOfBirth,
    string Gender,
    string Phone,
    string? Email,
    string? Address);

// 2. Server-side validation using FluentValidation
public class CreatePatientCommandValidator : AbstractValidator<CreatePatientCommand>
{
    public CreatePatientCommandValidator()
    {
        RuleFor(x => x.MedicalRecordNumber).NotEmpty().MaximumLength(32);
        RuleFor(x => x.FirstName).NotEmpty().MaximumLength(100);
        RuleFor(x => x.LastName).NotEmpty().MaximumLength(100);
        RuleFor(x => x.DateOfBirth).LessThanOrEqualTo(DateOnly.FromDateTime(DateTime.UtcNow))
            .WithMessage("Date of birth cannot be in the future.");
        RuleFor(x => x.Gender).NotEmpty().MaximumLength(20);
        RuleFor(x => x.Phone).NotEmpty().MaximumLength(30);
        RuleFor(x => x.Email).EmailAddress().When(x => !string.IsNullOrWhiteSpace(x.Email));
        RuleFor(x => x.Address).MaximumLength(300);
    }
}

// 3. The Handler (executes the business logic)
public class CreatePatientCommandHandler
{
    private readonly IApplicationDbContext _context;

    public CreatePatientCommandHandler(IApplicationDbContext context)
    {
        _context = context;
    }

    public async Task<PatientDto> HandleAsync(CreatePatientCommand command, CancellationToken ct = default)
    {
        var mrn = command.MedicalRecordNumber.Trim().ToUpperInvariant();

        // Business rule: prevent duplicate active MRN
        var exists = await _context.Patients
            .AnyAsync(p => !p.IsDeleted && p.MedicalRecordNumber == mrn, ct);

        if (exists)
            throw new InvalidOperationException($"A patient with MRN '{mrn}' already exists.");

        var patient = new Patient
        {
            MedicalRecordNumber = mrn,
            FirstName = command.FirstName.Trim(),
            LastName = command.LastName.Trim(),
            DateOfBirth = command.DateOfBirth,
            Gender = command.Gender.Trim(),
            Phone = command.Phone.Trim(),
            Email = string.IsNullOrWhiteSpace(command.Email) ? null : command.Email.Trim(),
            Address = string.IsNullOrWhiteSpace(command.Address) ? null : command.Address.Trim()
        };

        _context.Patients.Add(patient);
        await _context.SaveChangesAsync(ct);

        return new PatientDto(
            patient.Id, patient.MedicalRecordNumber, patient.FirstName, patient.LastName,
            patient.FullName, patient.DateOfBirth, patient.Gender, patient.Phone,
            patient.Email, patient.Address, patient.CreatedAtUtc, patient.UpdatedAtUtc);
    }
}