FROM mcr.microsoft.com/dotnet/sdk:8.0 AS build
WORKDIR /src

# Copy only csproj
COPY ApiOne.csproj .

# Restore dependencies
RUN dotnet restore ApiOne.csproj

# Copy all source code
COPY . .

# Publish
RUN dotnet publish ApiOne.csproj -c Release -o /app/publish

# Runtime image
FROM mcr.microsoft.com/dotnet/aspnet:8.0 AS runtime
WORKDIR /app

COPY --from=build /app/publish .

EXPOSE 8080

ENTRYPOINT ["dotnet", "ApiOne.dll"]
