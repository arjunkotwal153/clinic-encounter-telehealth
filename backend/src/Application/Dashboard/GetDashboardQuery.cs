using Healthcare.Application.Common.Interfaces;
using Healthcare.Domain.Constants;
using Microsoft.EntityFrameworkCore;

namespace Healthcare.Application.Dashboard;

public record DashboardDto(
    int TotalPatients,
    int TodaysAppointments,
    int ScheduledCount,
    int CompletedCount,
    int CancelledCount);

public class GetDashboardQueryHandler
{
    private readonly IApplicationDbContext _context;
    public GetDashboardQueryHandler(IApplicationDbContext context) => _context = context;

    public async Task<DashboardDto> HandleAsync(CancellationToken ct = default)
    {
        var todayStart = DateTime.UtcNow.Date;
        var tomorrowStart = todayStart.AddDays(1);

        var totalPatients = await _context.Patients.CountAsync(p => !p.IsDeleted, ct);
        var activeAppts = _context.Appointments.AsNoTracking().Where(a => !a.IsDeleted);

        var todaysAppointments = await activeAppts
            .CountAsync(a => a.StartTimeUtc >= todayStart && a.StartTimeUtc < tomorrowStart, ct);

        var scheduled = await activeAppts.CountAsync(a => a.Status == AppointmentStatus.Scheduled, ct);
        var completed = await activeAppts.CountAsync(a => a.Status == AppointmentStatus.Completed, ct);
        var cancelled = await activeAppts.CountAsync(a => a.Status == AppointmentStatus.Cancelled, ct);

        return new DashboardDto(totalPatients, todaysAppointments, scheduled, completed, cancelled);
    }
}