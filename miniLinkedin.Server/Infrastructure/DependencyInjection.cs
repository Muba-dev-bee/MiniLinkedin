using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.Configuration;
using Microsoft.Extensions.DependencyInjection;

namespace Infrastructure;

public static class DependencyInjection
{
    public static IServiceCollection AddInfrastructure(this IServiceCollection services, IConfiguration configuration)
    {
        var isDevelopment = string.Equals(Environment.GetEnvironmentVariable("ASPNETCORE_ENVIRONMENT"), "Development", StringComparison.OrdinalIgnoreCase);
        if (isDevelopment)
        {
            var connection = configuration.GetConnectionString("Default") ?? "Data Source=./App_Data/minilinkedin.db";
            services.AddDbContext<AppDbContext>(o => o.UseSqlite(connection));
        }
        else
        {
            var connection = configuration.GetConnectionString("Default") ?? "Host=localhost;Port=5432;Database=minilinkedin;Username=postgres;Password=postgres";
            services.AddDbContext<AppDbContext>(o => o.UseNpgsql(connection));
        }
        return services;
    }
}


