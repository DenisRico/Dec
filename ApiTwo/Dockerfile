FROM mcr.microsoft.com/dotnet/sdk:8.0 AS build
WORKDIR /src

COPY ApiTwo/ApiTwo.csproj ApiTwo/
RUN dotnet restore ApiTwo/ApiTwo.csproj

COPY ApiTwo/ ApiTwo/
WORKDIR /src/ApiTwo

RUN dotnet publish ApiTwo.csproj -c Release -o /app/publish

FROM mcr.microsoft.com/dotnet/aspnet:8.0 AS runtime
WORKDIR /app
COPY --from=build /app/publish .
EXPOSE 8080
ENTRYPOINT ["dotnet", "ApiTwo.dll"]