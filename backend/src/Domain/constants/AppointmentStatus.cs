namespace Healthcare.Domain.Constants;

public static class AppointmentStatus
{
    public const string Scheduled = "Scheduled";
    public const string Completed = "Completed";
    public const string Cancelled = "Cancelled";

    public static readonly string[] All = [Scheduled, Completed, Cancelled];
}