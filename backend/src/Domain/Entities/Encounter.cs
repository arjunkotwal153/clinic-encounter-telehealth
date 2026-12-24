using Healthcare.Domain.Common;

namespace Healthcare.Domain.Entities;

public class Encounter : BaseEntity
{
    public int PatientId { get; set; }
    public int ProviderId { get; set; }
    public int? AppointmentId { get; set; } // Optional: walk-in encounters may have no appointment
    public DateTime EncounterDateUtc { get; set; }
    public string ChiefComplaint { get; set; } = string.Empty;
    public string ClinicalNotes { get; set; } = string.Empty;

    // Navigation properties
    public Patient Patient { get; set; } = null!;
    public Provider Provider { get; set; } = null!;
    public Appointment? Appointment { get; set; }
}