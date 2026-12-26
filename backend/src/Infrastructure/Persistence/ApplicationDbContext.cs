using Healthcare.Application.Common.Interfaces;
using Healthcare.Domain.Entities;
using Microsoft.EntityFrameworkCore;

namespace Healthcare.Infrastructure.Persistence;

public class ApplicationDbContext : DbContext, IApplicationDbContext
{
    public ApplicationDbContext(DbContextOptions<ApplicationDbContext> options)
        : base(options)
    {
    }

    public DbSet<Patient> Patients => Set<Patient>();
    public DbSet<Provider> Providers => Set<Provider>();
    public DbSet<Appointment> Appointments => Set<Appointment>();
    public DbSet<Encounter> Encounters => Set<Encounter>();

    protected override void OnModelCreating(ModelBuilder modelBuilder)
    {
        base.OnModelCreating(modelBuilder);

        modelBuilder.Entity<Patient>(entity =>
        {
            entity.ToTable("Patients", "dbo");
            entity.HasKey(p => p.Id);
            entity.Property(p => p.MedicalRecordNumber).HasMaxLength(32).IsRequired();
            entity.Property(p => p.FirstName).HasMaxLength(100).IsRequired();
            entity.Property(p => p.LastName).HasMaxLength(100).IsRequired();
            entity.Property(p => p.Gender).HasMaxLength(20).IsRequired();
            entity.Property(p => p.Phone).HasMaxLength(30).IsRequired();
            entity.Property(p => p.Email).HasMaxLength(150);
            entity.Property(p => p.Address).HasMaxLength(300);
            entity.Ignore(p => p.FullName); // Computed in C#, not a DB column
        });

        modelBuilder.Entity<Provider>(entity =>
        {
            entity.ToTable("Providers", "dbo");
            entity.HasKey(p => p.Id);
            entity.Property(p => p.FullName).HasMaxLength(150).IsRequired();
            entity.Property(p => p.Specialty).HasMaxLength(100).IsRequired();
        });

        modelBuilder.Entity<Appointment>(entity =>
        {
            entity.ToTable("Appointments", "dbo");
            entity.HasKey(a => a.Id);
            entity.Property(a => a.Status).HasMaxLength(20).IsRequired();
            entity.Property(a => a.ReasonForVisit).HasMaxLength(500).IsRequired();
            entity.Property(a => a.CancellationReason).HasMaxLength(500);

            entity.HasOne(a => a.Patient)
                .WithMany(p => p.Appointments)
                .HasForeignKey(a => a.PatientId)
                .OnDelete(DeleteBehavior.Restrict);

            entity.HasOne(a => a.Provider)
                .WithMany(p => p.Appointments)
                .HasForeignKey(a => a.ProviderId)
                .OnDelete(DeleteBehavior.Restrict);
        });

        modelBuilder.Entity<Encounter>(entity =>
        {
            entity.ToTable("Encounters", "dbo");
            entity.HasKey(e => e.Id);
            entity.Property(e => e.ChiefComplaint).HasMaxLength(300).IsRequired();
            entity.Property(e => e.ClinicalNotes).IsRequired();

            entity.HasOne(e => e.Patient)
                .WithMany(p => p.Encounters)
                .HasForeignKey(e => e.PatientId)
                .OnDelete(DeleteBehavior.Restrict);

            entity.HasOne(e => e.Provider)
                .WithMany(p => p.Encounters)
                .HasForeignKey(e => e.ProviderId)
                .OnDelete(DeleteBehavior.Restrict);

            entity.HasOne(e => e.Appointment)
                .WithMany(a => a.Encounters)
                .HasForeignKey(e => e.AppointmentId)
                .OnDelete(DeleteBehavior.SetNull);
        });
    }
}