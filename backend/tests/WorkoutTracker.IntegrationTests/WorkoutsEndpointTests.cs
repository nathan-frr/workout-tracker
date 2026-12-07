
using System.Net;
using System.Net.Http.Json;
using System.Text.Json;
using System.Text.Json.Serialization;

using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.DependencyInjection;

using WorkoutTracker.Application.Services.Workouts.DTOs;
using WorkoutTracker.Infrastructure.Data;

namespace WorkoutTracker.IntegrationTests;

public sealed class WorkoutsEndpointTests(
    WorkoutTrackerApiFixture fixture)
    : IClassFixture<WorkoutTrackerApiFixture>
{
    private static readonly JsonSerializerOptions JsonOptions = new(JsonSerializerDefaults.Web)
    {
        Converters = { new JsonStringEnumConverter() }
    };

    [Fact]
    public async Task OtherUser_CannotGetOrDeleteWorkout()
    {
        await using var scope = fixture.Factory.Services.CreateAsyncScope();
        var context = scope.ServiceProvider.GetRequiredService<WorkoutTrackerDbContext>();

        var exerciseId = await context.Exercises
            .Where(exercise => !exercise.IsDeleted)
            .Select(exercise => exercise.Id)
            .FirstAsync();

        var request = CreateWorkoutRequest(exerciseId, "Authorization test workout");

        Guid workoutId = Guid.Empty;

        try
        {
            using var createResponse = await fixture.Client.PostAsJsonAsync("/api/workouts", request);

            Assert.Equal(HttpStatusCode.Created, createResponse.StatusCode);

            var workout = await createResponse.Content.ReadFromJsonAsync<WorkoutResponse>(JsonOptions);

            Assert.NotNull(workout);
            workoutId = workout.Id;

            using var getResponse = await fixture.SecondClient.GetAsync($"/api/workouts/{workoutId}");

            Assert.Equal(HttpStatusCode.NotFound, getResponse.StatusCode);

            using var deleteResponse = await fixture.SecondClient.DeleteAsync($"/api/workouts/{workoutId}");

            Assert.Equal(HttpStatusCode.NotFound, deleteResponse.StatusCode);

            using var ownerResponse = await fixture.Client.GetAsync($"/api/workouts/{workoutId}");

            Assert.Equal(HttpStatusCode.OK, ownerResponse.StatusCode);
        }
        finally
        {
            if (workoutId != Guid.Empty)
            {
                using var cleanupResponse = await fixture.Client.DeleteAsync($"/api/workouts/{workoutId}");

                Assert.Equal(HttpStatusCode.NoContent, cleanupResponse.StatusCode);
            }
        }
    }

    [Fact]
    public async Task CreateWorkout_WithoutAntiforgeryToken_ReturnsBadRequest()
    {
        await using var scope = fixture.Factory.Services.CreateAsyncScope();
        var context = scope.ServiceProvider.GetRequiredService<WorkoutTrackerDbContext>();

        var exerciseId = await context.Exercises
            .Where(exercise => !exercise.IsDeleted)
            .Select(exercise => exercise.Id)
            .FirstAsync();

        var csrfToken = fixture.Client.DefaultRequestHeaders
            .GetValues("X-CSRF-TOKEN")
            .Single();
        fixture.Client.DefaultRequestHeaders.Remove("X-CSRF-TOKEN");

        try
        {
            using var response = await fixture.Client.PostAsJsonAsync(
                "/api/workouts",
                CreateWorkoutRequest(exerciseId));

            Assert.Equal(HttpStatusCode.BadRequest, response.StatusCode);
        }
        finally
        {
            fixture.Client.DefaultRequestHeaders.Add(
                "X-CSRF-TOKEN",
                csrfToken);
        }
    }

    [Fact]
    public async Task DeleteWorkout_WithoutAntiforgeryToken_ReturnsBadRequest()
    {
        await using var scope = fixture.Factory.Services.CreateAsyncScope();
        var context = scope.ServiceProvider.GetRequiredService<WorkoutTrackerDbContext>();

        var exerciseId = await context.Exercises
            .Where(exercise => !exercise.IsDeleted)
            .Select(exercise => exercise.Id)
            .FirstAsync();

        var request = CreateWorkoutRequest(exerciseId);
        Guid? workoutId = null;

        try
        {
            using var createResponse = await fixture.Client.PostAsJsonAsync(
                "/api/workouts",
                request);

            Assert.Equal(HttpStatusCode.Created, createResponse.StatusCode);

            var workout = await createResponse.Content.ReadFromJsonAsync<WorkoutResponse>(JsonOptions);

            Assert.NotNull(workout);
            workoutId = workout.Id;

            var csrfToken = fixture.Client.DefaultRequestHeaders
                .GetValues("X-CSRF-TOKEN")
                .Single();
            fixture.Client.DefaultRequestHeaders.Remove("X-CSRF-TOKEN");

            try
            {
                using var deleteResponse = await fixture.Client.DeleteAsync($"/api/workouts/{workoutId}");

                Assert.Equal(HttpStatusCode.BadRequest, deleteResponse.StatusCode);
            }
            finally
            {
                fixture.Client.DefaultRequestHeaders.Add(
                    "X-CSRF-TOKEN",
                    csrfToken);
            }

            using var ownerResponse = await fixture.Client.GetAsync($"/api/workouts/{workoutId}");

            Assert.Equal(HttpStatusCode.OK, ownerResponse.StatusCode);
        }
        finally
        {
            if (workoutId.HasValue)
            {
                using var cleanupResponse = await fixture.Client.DeleteAsync($"/api/workouts/{workoutId.Value}");

                Assert.Equal(HttpStatusCode.NoContent, cleanupResponse.StatusCode);
            }
        }
    }

    private static CreateWorkoutRequest CreateWorkoutRequest(
        Guid exerciseId,
        string title = "CSRF test workout")
    {
        return new CreateWorkoutRequest(
            Title: title,
            WorkoutDate: new DateOnly(2025, 1, 15),
            StartedAtTime: null,
            DurationInMinutes: 45,
            Location: null,
            WorkoutType: null,
            Notes: null,
            Exercises:
            [
                new CreateWorkoutExerciseRequest(
                    ExerciseId: exerciseId,
                    Order: 1,
                    Sets:
                    [
                        new CreateSetEntryRequest(
                            SetNumber: 1,
                            Reps: 10,
                            Weight: 50,
                            DurationInSeconds: null,
                            DistanceInMeters: null,
                            IsCompleted: true,
                            Notes: null)
                    ])
            ]);
    }

}
