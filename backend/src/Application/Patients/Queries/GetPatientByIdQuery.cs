using Healthcare.Application.Common.Interfaces;
using Healthcare.Application.Patients.DTOs;
using Microsoft.EntityFrameworkCore;

namespace Healthcare.Application.Patients.Queries;

public record GetPatientByIdQuery(int Id);

public class GetPatientByIdQueryHandler
{
    private readonly IApplicationDbContext _context;
    public GetPatientByIdQueryHandler(IApplicationDbContext context) => _context = context;

    public async Task<PatientDto?> HandleAsync(GetPatientByIdQuery query, CancellationToken ct = default)
    {
        return await _context.Patients
            .AsNoTracking()
            .Where(p => p.Id == query.Id && !p.IsDeleted)
            .Select(p => new PatientDto(
                p.Id, p.MedicalRecordNumber, p.FirstName, p.LastName,
                p.FirstName + " " + p.LastName, p.DateOfBirth, p.Gender,
                p.Phone, p.Email, p.Address, p.CreatedAtUtc, p.UpdatedAtUtc))
            .FirstOrDefaultAsync(ct);
    }
}