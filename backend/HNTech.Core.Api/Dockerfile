# Sử dụng SDK .NET 9 để build
FROM mcr.microsoft.com/dotnet/sdk:9.0 AS build
WORKDIR /src

# Copy các file dự án
COPY *.sln .
COPY HNTech.Core/*.csproj ./HNTech.Core/
COPY HNTech.Core.Api/*.csproj ./HNTech.Core.Api/

# Restore dependencies
RUN dotnet restore

# Copy toàn bộ code và build
COPY . .
RUN dotnet publish HNTech.Core.Api/HNTech.Core.Api.csproj -c Release -o /app/out

# Giai đoạn chạy runtime .NET 9
FROM mcr.microsoft.com/dotnet/aspnet:9.0
WORKDIR /app
COPY --from=build /app/out .

# Mở cổng API
EXPOSE 80
ENTRYPOINT ["dotnet", "HNTech.Core.Api.dll"]