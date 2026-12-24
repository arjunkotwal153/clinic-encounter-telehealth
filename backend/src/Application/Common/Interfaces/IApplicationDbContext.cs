using Healthcare.Domain.Entities;
using Microsoft.EntityFrameworkCore;

namespace Healthcare.Application.Common.Interfaces;

public interface IApplicationDbContext
{
    DbSet<Patient> Patients { get; }
    DbSet<Provider> Providers { get; }
    DbSet<Appointment> Appointments { get; }
    DbSet<Encounter> Encounters { get; }

    Task<int> SaveChangesAsync(CancellationToken cancellationToken = default);
}