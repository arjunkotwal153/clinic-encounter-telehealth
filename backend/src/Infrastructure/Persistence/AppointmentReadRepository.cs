using System.Data;
using Healthcare.Application.Appointments.DTOs;
using Healthcare.Application.Appointments.Queries;
using Healthcare.Application.Common.Models;
using Microsoft.Data.SqlClient;
using Microsoft.EntityFrameworkCore;

namespace Healthcare.Infrastructure.Persistence;

public class AppointmentReadRepository : IAppointmentReadRepository
{
    private readonly ApplicationDbContext _context;

    public AppointmentReadRepository(ApplicationDbContext context)
    {
        _context = context;
    }

    public async Task<PagedResult<AppointmentDto>> GetPagedAsync(
        GetAppointmentsPagedQuery query,
        CancellationToken ct = default)
    {
        var items = new List<AppointmentDto>();
        int totalCount = 0;

        var connection = _context.Database.GetDbConnection();
        if (connection.State != ConnectionState.Open)
            await connection.OpenAsync(ct);

        using var command = connection.CreateCommand();
        command.CommandText = "dbo.usp_GetAppointmentsPaged";
        command.CommandType = CommandType.StoredProcedure;

        command.Parameters.Add(new SqlParameter("@PatientId", (object?)query.PatientId ?? DBNull.Value));
        command.Parameters.Add(new SqlParameter("@ProviderId", (object?)query.ProviderId ?? DBNull.Value));
        command.Parameters.Add(new SqlParameter("@Status", (object?)query.Status ?? DBNull.Value));
        command.Parameters.Add(new SqlParameter("@DateFromUtc", (object?)query.DateFromUtc ?? DBNull.Value));
        command.Parameters.Add(new SqlParameter("@DateToUtc", (object?)query.DateToUtc ?? DBNull.Value));
        command.Parameters.Add(new SqlParameter("@SortBy", query.SortBy));
        command.Parameters.Add(new SqlParameter("@SortDir", query.SortDir));
        command.Parameters.Add(new SqlParameter("@PageNumber", query.PageNumber));
        command.Parameters.Add(new SqlParameter("@PageSize", query.PageSize));

        using var reader = await command.ExecuteReaderAsync(ct);
        while (await reader.ReadAsync(ct))
        {
            totalCount = reader.GetInt32(reader.GetOrdinal("TotalCount"));
            items.Add(new AppointmentDto(
                reader.GetInt32(reader.GetOrdinal("Id")),
                reader.GetInt32(reader.GetOrdinal("PatientId")),
                reader.GetString(reader.GetOrdinal("PatientName")),
                reader.GetString(reader.GetOrdinal("MedicalRecordNumber")),
                reader.GetInt32(reader.GetOrdinal("ProviderId")),
                reader.GetString(reader.GetOrdinal("ProviderName")),
                reader.GetString(reader.GetOrdinal("ProviderSpecialty")),
                reader.GetDateTime(reader.GetOrdinal("StartTimeUtc")),
                reader.GetDateTime(reader.GetOrdinal("EndTimeUtc")),
                reader.GetString(reader.GetOrdinal("Status")),
                reader.GetString(reader.GetOrdinal("ReasonForVisit")),
                reader.GetDateTime(reader.GetOrdinal("CreatedAtUtc"))
            ));
        }

        return new PagedResult<AppointmentDto>(items, totalCount, query.PageNumber, query.PageSize);
    }
}