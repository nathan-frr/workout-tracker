namespace WorkoutTracker.IntegrationTests;

public sealed class HealthChecksEndpointTests(
    WorkoutTrackerApiFixture fixture)
    : IClassFixture<WorkoutTrackerApiFixture>
{
    [Fact]
    public async Task Live_ReturnsHealthy_WhenApiIsRunning()
    {
        using var response = await fixture.Client.GetAsync("/health/live");
        Assert.Equal(System.Net.HttpStatusCode.OK, response.StatusCode);
    }

    [Fact]
    public async Task Ready_ReturnsHealthy_WhenDatabaseIsAvailable()
    {
        using var response = await fixture.Client.GetAsync("/health/ready");
        Assert.Equal(System.Net.HttpStatusCode.OK, response.StatusCode);
    }
}