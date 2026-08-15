FROM mcr.microsoft.com/dotnet/sdk:8.0 AS build
WORKDIR /src

COPY ApiOne/ApiOne.csproj ApiOne/
RUN dotnet restore ApiOne/ApiOne.csproj

COPY ApiOne/ ApiOne/
WORKDIR /src/ApiOne

RUN dotnet publish ApiOne.csproj -c Release -o /app/publish

FROM mcr.microsoft.com/dotnet/aspnet:8.0 AS runtime
WORKDIR /app
COPY --from=build /app/publish .
EXPOSE 8080
ENTRYPOINT ["dotnet", "ApiOne.dll"]
