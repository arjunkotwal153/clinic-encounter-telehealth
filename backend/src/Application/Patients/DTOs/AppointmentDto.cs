namespace Healthcare.Application.Appointments.DTOs;

public record AppointmentDto(
    int Id,
    int PatientId,
    string PatientName,
    string MedicalRecordNumber,
    int ProviderId,
    string ProviderName,
    string ProviderSpecialty,
    DateTime StartTimeUtc,
    DateTime EndTimeUtc,
    string Status,
    string ReasonForVisit,
    DateTime CreatedAtUtc);