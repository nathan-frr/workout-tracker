using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.Logging;

using WorkoutTracker.Domain.Entities;

namespace WorkoutTracker.Infrastructure.Data;

public class WorkoutTrackerDbContextInitializer(
    ILogger<WorkoutTrackerDbContextInitializer> logger,
    WorkoutTrackerDbContext context)
{
    private readonly ILogger<WorkoutTrackerDbContextInitializer> _logger = logger;
    private readonly WorkoutTrackerDbContext _context = context;

    public async Task InitializeAsync()
    {
        try
        {
            // Apply pending EF Core migrations.
            await _context.Database.MigrateAsync();
        }
        catch (Exception ex)
        {
            _logger.LogError(
                ex,
                "An error occurred while Initializing the database.");

            throw;
        }
    }

    public async Task SeedAsync()
    {
        try
        {
            await TrySeedAsync();
        }
        catch (Exception ex)
        {
            _logger.LogError(
                ex,
                "An error occurred while seeding the database.");

            throw;
        }
    }

    private async Task TrySeedAsync()
    {
        // Seed built-in exercises if they don't already exist.
        var existingExerciseAssetIds = await _context.Exercises
            .Where(e => e.IsBuiltIn && !e.IsDeleted)
            .Select(e => e.AssetId)
            .ToHashSetAsync();

        var missingExercises = ExercisesList.BuiltInExercises
            .Where(e => !existingExerciseAssetIds.Contains(e.AssetId))
            .ToArray();

        if (missingExercises.Length > 0)
        {
            _context.Exercises.AddRange(missingExercises);

            await _context.SaveChangesAsync();
        }

        if (!await _context.MuscleGroups.AnyAsync())
        {
            _context.MuscleGroups.AddRange(
                new MuscleGroup { Name = "Abductors" },
                new MuscleGroup { Name = "Adductors" },
                new MuscleGroup { Name = "Abs" },
                new MuscleGroup { Name = "Biceps" },
                new MuscleGroup { Name = "Calves" },
                new MuscleGroup { Name = "Cardio" },
                new MuscleGroup { Name = "Chest" },
                new MuscleGroup { Name = "Forearms" },
                new MuscleGroup { Name = "Full Body" },
                new MuscleGroup { Name = "Glutes" },
                new MuscleGroup { Name = "Hamstrings" },
                new MuscleGroup { Name = "Lats" },
                new MuscleGroup { Name = "Lower Back" },
                new MuscleGroup { Name = "Neck" },
                new MuscleGroup { Name = "Quadriceps" },
                new MuscleGroup { Name = "Shoulders" },
                new MuscleGroup { Name = "Traps" },
                new MuscleGroup { Name = "Triceps" },
                new MuscleGroup { Name = "Upper Back" });

            await _context.SaveChangesAsync();
        }

        var populatedExercises = await _context.Exercises
            .Where(e => e.IsBuiltIn && !e.IsDeleted)
            .ToDictionaryAsync(e => e.AssetId!);

        var populatedMuscleGroups = await _context.MuscleGroups
            .ToDictionaryAsync(g => g.Name);

        var existingMuscleGroupAssignments = await _context.ExerciseMuscleGroups
            .ToDictionaryAsync(a => (a.ExerciseId, a.MuscleGroupId));

        var missingMuscleGroupAssignments = ExercisesList.MuscleGroupAssignments
            .Where(a => !existingMuscleGroupAssignments.ContainsKey((populatedExercises[a.ExerciseAssetId].Id, populatedMuscleGroups[a.MuscleGroupName].Id)))
            .Select(a => new ExerciseMuscleGroup
            {
                ExerciseId = populatedExercises[a.ExerciseAssetId].Id,
                MuscleGroupId = populatedMuscleGroups[a.MuscleGroupName].Id,
                Role = a.Role
            })
            .ToArray();

        if (missingMuscleGroupAssignments.Length > 0)
        {
            _context.ExerciseMuscleGroups.AddRange(missingMuscleGroupAssignments);

            await _context.SaveChangesAsync();
        }
    }
}