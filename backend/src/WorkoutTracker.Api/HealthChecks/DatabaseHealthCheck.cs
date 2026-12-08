using Microsoft.Extensions.Diagnostics.HealthChecks;

using WorkoutTracker.Infrastructure.Data;

namespace WorkoutTracker.Api.HealthChecks;

public class DatabaseHealthCheck(WorkoutTrackerDbContext context) : IHealthCheck
{
    private readonly WorkoutTrackerDbContext _context = context;

    public async Task<HealthCheckResult> CheckHealthAsync(
        HealthCheckContext context,
        CancellationToken cancellationToken = default)
    {
        try
        {
            var isHealthy = await _context.Database.CanConnectAsync(cancellationToken);

            return isHealthy
                ? HealthCheckResult.Healthy()
                : HealthCheckResult.Unhealthy("Database is unavailable.");

        }
        catch (OperationCanceledException)
        {
            throw;
        }
        catch (Exception)
        {
            return HealthCheckResult.Unhealthy("Database is unavailable.");
        }
    }
}