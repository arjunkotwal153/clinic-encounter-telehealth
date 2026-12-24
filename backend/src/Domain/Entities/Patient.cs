using Healthcare.Domain.Common;

namespace Healthcare.Domain.Entities;

public class Patient : BaseEntity
{
    public string MedicalRecordNumber { get; set; } = string.Empty;
    public string FirstName { get; set; } = string.Empty;
    public string LastName { get; set; } = string.Empty;
    public DateOnly DateOfBirth { get; set; }
    public string Gender { get; set; } = string.Empty;
    public string Phone { get; set; } = string.Empty;
    public string? Email { get; set; }
    public string? Address { get; set; }

    // Computed property (not stored in DB)
    public string FullName => $"{FirstName} {LastName}".Trim();

    // Navigation properties
    public ICollection<Appointment> Appointments { get; set; } = new List<Appointment>();
    public ICollection<Encounter> Encounters { get; set; } = new List<Encounter>();
}