# Build
FROM mcr.microsoft.com/dotnet/sdk:10.0 AS build

# Install EF Core CLI for generating migration bundles.
RUN dotnet tool install --global dotnet-ef --version 10.0.13
ENV PATH="${PATH}:/root/.dotnet/tools"

WORKDIR /src

# Copy project files first, so NuGet restore can be cached.
COPY backend/src/WorkoutTracker.Domain/WorkoutTracker.Domain.csproj backend/src/WorkoutTracker.Domain/
COPY backend/src/WorkoutTracker.Application/WorkoutTracker.Application.csproj backend/src/WorkoutTracker.Application/
COPY backend/src/WorkoutTracker.Infrastructure/WorkoutTracker.Infrastructure.csproj backend/src/WorkoutTracker.Infrastructure/
COPY backend/src/WorkoutTracker.Api/WorkoutTracker.Api.csproj backend/src/WorkoutTracker.Api/

# Restore dependencies.
RUN dotnet restore backend/src/WorkoutTracker.Api/WorkoutTracker.Api.csproj

# Copy the source code.
COPY backend/src/WorkoutTracker.Domain/ backend/src/WorkoutTracker.Domain/
COPY backend/src/WorkoutTracker.Application/ backend/src/WorkoutTracker.Application/
COPY backend/src/WorkoutTracker.Infrastructure/ backend/src/WorkoutTracker.Infrastructure/
COPY backend/src/WorkoutTracker.Api/ backend/src/WorkoutTracker.Api/

# Compile and publish the API.
RUN dotnet publish backend/src/WorkoutTracker.Api/WorkoutTracker.Api.csproj --configuration Release --output /app/publish --no-restore

# Generate the EF Core migration bundle.
RUN dotnet ef migrations bundle --project backend/src/WorkoutTracker.Infrastructure/WorkoutTracker.Infrastructure.csproj --startup-project backend/src/WorkoutTracker.Api/WorkoutTracker.Api.csproj --configuration Release --output /app/publish/efbundle

# Run the application
FROM mcr.microsoft.com/dotnet/aspnet:10.0 AS runtime

WORKDIR /app

# ASP.NET Core will listen on port 8080.
ENV ASPNETCORE_HTTP_PORTS=8080

COPY --from=build /app/publish .

EXPOSE 8080

# Run as a non-root user.
USER $APP_UID

ENTRYPOINT ["dotnet", "WorkoutTracker.Api.dll"]
