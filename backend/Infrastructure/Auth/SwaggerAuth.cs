using System.Net;
using System.Security.Cryptography;
using System.Text;

public class SwaggerAuth
{
    private readonly RequestDelegate _next;
    private readonly string? _username;
    private readonly string? _password;

    public SwaggerAuth(RequestDelegate next)
    {
        _next = next;
        _username = Environment.GetEnvironmentVariable("SWAGGER_ADMIN_LOGIN");
        _password = Environment.GetEnvironmentVariable("SWAGGER_ADMIN_PASSWORD");
    }

    public async Task Invoke(HttpContext context)
    {
        var path = context.Request.Path;
        if (!path.StartsWithSegments("/swagger") || path.Value!.EndsWith(".json"))
        {
            await _next.Invoke(context);
            return;
        }

        if (IsAuthorized(context.Request.Headers.Authorization.ToString()))
        {
            await _next.Invoke(context);
            return;
        }

        context.Response.Headers["WWW-Authenticate"] = "Basic";
        context.Response.StatusCode = (int)HttpStatusCode.Unauthorized;
        await context.Response.WriteAsync("Unauthorized");
    }

    private bool IsAuthorized(string authHeader)
    {
        if (string.IsNullOrEmpty(_username) || string.IsNullOrEmpty(_password) || !authHeader.StartsWith("Basic "))
            return false;

        try
        {
            var decoded = Encoding.UTF8.GetString(Convert.FromBase64String(authHeader["Basic ".Length..].Trim()));
            var credentials = decoded.Split(':', 2);
            if (credentials.Length != 2)
                return false;

            return SecureEquals(credentials[0], _username) & SecureEquals(credentials[1], _password);
        }
        catch (FormatException)
        {
            return false;
        }
    }

    private static bool SecureEquals(string a, string b)
    {
        var hashA = SHA256.HashData(Encoding.UTF8.GetBytes(a));
        var hashB = SHA256.HashData(Encoding.UTF8.GetBytes(b));
        return CryptographicOperations.FixedTimeEquals(hashA, hashB);
    }
}
