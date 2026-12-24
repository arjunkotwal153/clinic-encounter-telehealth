using Healthcare.Domain.Common;
using Healthcare.Domain.Constants;

namespace Healthcare.Domain.Entities;

public class Appointment : BaseEntity
{
    public int PatientId { get; set; }
    public int ProviderId { get; set; }
    public DateTime StartTimeUtc { get; set; }
    public DateTime EndTimeUtc { get; set; }
    public string Status { get; set; } = AppointmentStatus.Scheduled;
    public string ReasonForVisit { get; set; } = string.Empty;
    public string? CancellationReason { get; set; }

    // Navigation properties
    public Patient Patient { get; set; } = null!;
    public Provider Provider { get; set; } = null!;
    public ICollection<Encounter> Encounters { get; set; } = new List<Encounter>();
}