using Healthcare.Application.Appointments.DTOs;
using Healthcare.Application.Common.Models;

namespace Healthcare.Application.Appointments.Queries;

public record GetAppointmentsPagedQuery(
    int? PatientId = null,
    int? ProviderId = null,
    string? Status = null,
    DateTime? DateFromUtc = null,
    DateTime? DateToUtc = null,
    string SortBy = "StartTimeUtc",
    string SortDir = "ASC",
    int PageNumber = 1,
    int PageSize = 10);

public interface IAppointmentReadRepository
{
    Task<PagedResult<AppointmentDto>> GetPagedAsync(
        GetAppointmentsPagedQuery query,
        CancellationToken ct = default);
}

public class GetAppointmentsPagedQueryHandler
{
    private readonly IAppointmentReadRepository _repository;

    public GetAppointmentsPagedQueryHandler(IAppointmentReadRepository repository)
    {
        _repository = repository;
    }

    public Task<PagedResult<AppointmentDto>> HandleAsync(
        GetAppointmentsPagedQuery query,
        CancellationToken ct = default)
        => _repository.GetPagedAsync(query, ct);
}