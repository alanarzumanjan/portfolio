using System.Security.Cryptography;
using System.Text;

public static class VoterKey
{
    public static string FromRequest(HttpContext context)
    {
        var ip = context.Connection.RemoteIpAddress?.ToString() ?? "unknown";
        var salt = Environment.GetEnvironmentVariable("VOTER_SALT") ?? "portfolio-votes";
        var hash = SHA256.HashData(Encoding.UTF8.GetBytes($"{salt}:{ip}"));
        return Convert.ToHexString(hash).ToLowerInvariant();
    }
}
