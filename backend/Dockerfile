FROM mcr.microsoft.com/dotnet/sdk:9.0 AS build
WORKDIR /app

COPY *.csproj ./
RUN dotnet restore

COPY . ./
RUN dotnet publish -c Release -o /out

FROM mcr.microsoft.com/dotnet/aspnet:9.0
WORKDIR /app

COPY --from=build /out .

ENV DOTNET_RUNNING_IN_CONTAINER=true

ENV ASPNETCORE_ENVIRONMENT=Production

EXPOSE 5000

USER $APP_UID

ENTRYPOINT ["dotnet", "backend.dll"]
