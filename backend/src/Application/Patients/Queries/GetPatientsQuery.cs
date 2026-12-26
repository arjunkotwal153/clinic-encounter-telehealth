using Healthcare.Application.Common.Interfaces;
using Healthcare.Application.Common.Models;
using Healthcare.Application.Patients.DTOs;
using Microsoft.EntityFrameworkCore;

namespace Healthcare.Application.Patients.Queries;

// The Query (input parameters for a read operation)
public record GetPatientsQuery(
    string? Search = null,
    string SortBy = "LastName",
    string SortDir = "ASC",
    int PageNumber = 1,
    int PageSize = 10);

public class GetPatientsQueryHandler
{
    private readonly IApplicationDbContext _context;

    public GetPatientsQueryHandler(IApplicationDbContext context)
    {
        _context = context;
    }

    public async Task<PagedResult<PatientDto>> HandleAsync(GetPatientsQuery query, CancellationToken ct = default)
    {
        var page = query.PageNumber < 1 ? 1 : query.PageNumber;
        var size = query.PageSize is < 1 or > 100 ? 10 : query.PageSize;

        var q = _context.Patients.AsNoTracking().Where(p => !p.IsDeleted);

        if (!string.IsNullOrWhiteSpace(query.Search))
        {
            var term = query.Search.Trim();
            q = q.Where(p =>
                p.FirstName.Contains(term) ||
                p.LastName.Contains(term) ||
                p.MedicalRecordNumber.Contains(term) ||
                p.Phone.Contains(term));
        }

        var isDesc = query.SortDir.Equals("DESC", StringComparison.OrdinalIgnoreCase);
        q = query.SortBy.ToLowerInvariant() switch
        {
            "firstname" => isDesc ? q.OrderByDescending(p => p.FirstName) : q.OrderBy(p => p.FirstName),
            "mrn" => isDesc ? q.OrderByDescending(p => p.MedicalRecordNumber) : q.OrderBy(p => p.MedicalRecordNumber),
            "createdat" => isDesc ? q.OrderByDescending(p => p.CreatedAtUtc) : q.OrderBy(p => p.CreatedAtUtc),
            _ => isDesc ? q.OrderByDescending(p => p.LastName) : q.OrderBy(p => p.LastName)
        };

        var total = await q.CountAsync(ct);

        var items = await q
            .Skip((page - 1) * size)
            .Take(size)
            .Select(p => new PatientDto(
                p.Id, p.MedicalRecordNumber, p.FirstName, p.LastName,
                p.FirstName + " " + p.LastName, p.DateOfBirth, p.Gender,
                p.Phone, p.Email, p.Address, p.CreatedAtUtc, p.UpdatedAtUtc))
            .ToListAsync(ct);

        return new PagedResult<PatientDto>(items, total, page, size);
    }
}