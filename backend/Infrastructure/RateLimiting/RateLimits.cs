using System.Threading.RateLimiting;
using Microsoft.AspNetCore.RateLimiting;

public static class RateLimits
{
    public const string Contacts = "contacts";
    public const string Login = "login";
    public const string Reviews = "reviews";

    private static readonly TimeSpan Window = TimeSpan.FromMinutes(10);

    public static IServiceCollection AddPortfolioRateLimits(this IServiceCollection services)
    {
        return services.AddRateLimiter(options =>
        {
            options.RejectionStatusCode = StatusCodes.Status429TooManyRequests;
            options.OnRejected = async (context, ct) =>
            {
                Console.WriteLine($"User {context.HttpContext.Connection.RemoteIpAddress}: Rate limit exceeded on {context.HttpContext.Request.Path}");
                await context.HttpContext.Response.WriteAsync("Rate limit exceeded. Please wait 10 minutes.", ct);
            };

            AddPerIpPolicy(options, Contacts, 3);
            AddPerIpPolicy(options, Login, 5);
            AddPerIpPolicy(options, Reviews, 5);
        });
    }

    private static void AddPerIpPolicy(RateLimiterOptions options, string name, int limit)
    {
        options.AddPolicy(name, context => RateLimitPartition.GetFixedWindowLimiter(
            context.Connection.RemoteIpAddress?.ToString() ?? "unknown",
            _ => new FixedWindowRateLimiterOptions
            {
                PermitLimit = limit,
                Window = Window,
                QueueLimit = 0
            }));
    }
}
