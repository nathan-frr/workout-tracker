
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Design;

namespace WorkoutTracker.Infrastructure.Data;

public class WorkoutTrackerDbContextFactory
    : IDesignTimeDbContextFactory<WorkoutTrackerDbContext>
{
    public WorkoutTrackerDbContext CreateDbContext(string[] args)
    {
        var connectionString =
            Environment.GetEnvironmentVariable("ConnectionStrings__WorkoutTracker")
            ?? "Host=localhost;Database=workout_tracker;Username=placeholder;Password=placeholder";

        var optionsBuilder =
            new DbContextOptionsBuilder<WorkoutTrackerDbContext>();

        optionsBuilder.UseNpgsql(connectionString);

        return new WorkoutTrackerDbContext(optionsBuilder.Options);
    }
}
