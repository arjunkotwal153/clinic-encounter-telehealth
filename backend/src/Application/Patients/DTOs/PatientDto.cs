namespace Healthcare.Application.Patients.DTOs;

public record PatientDto(
    int Id,
    string MedicalRecordNumber,
    string FirstName,
    string LastName,
    string FullName,
    DateOnly DateOfBirth,
    string Gender,
    string Phone,
    string? Email,
    string? Address,
    DateTime CreatedAtUtc,
    DateTime UpdatedAtUtc);