using System.IdentityModel.Tokens.Jwt;
using System.Security.Claims;
using System.Security.Cryptography;
using System.Text;
using Microsoft.IdentityModel.Tokens;

public class JwtService
{
    public const string Issuer = "portfolio-api";
    public const string Audience = "portfolio-admin";
    public const string CookieName = "admin_token";
    public static readonly TimeSpan Lifetime = TimeSpan.FromHours(8);

    public SymmetricSecurityKey Key { get; }

    public JwtService()
    {
        var secret = Environment.GetEnvironmentVariable("JWT_SECRET");

        if (string.IsNullOrWhiteSpace(secret) || Encoding.UTF8.GetByteCount(secret) < 32)
        {
            Console.WriteLine("⚠️ JWT_SECRET is not set or shorter than 32 bytes. Using random key, admin tokens will reset on restart.");
            Key = new SymmetricSecurityKey(RandomNumberGenerator.GetBytes(64));
        }
        else
        {
            Key = new SymmetricSecurityKey(Encoding.UTF8.GetBytes(secret));
        }
    }

    public TokenValidationParameters ValidationParameters => new()
    {
        ValidateIssuer = true,
        ValidIssuer = Issuer,
        ValidateAudience = true,
        ValidAudience = Audience,
        ValidateIssuerSigningKey = true,
        IssuerSigningKey = Key,
        ValidateLifetime = true,
        ClockSkew = TimeSpan.FromMinutes(1)
    };

    public (string Token, DateTime ExpiresAt) CreateToken(string login)
    {
        var expiresAt = DateTime.UtcNow.Add(Lifetime);

        var token = new JwtSecurityToken(
            issuer: Issuer,
            audience: Audience,
            claims: new[]
            {
                new Claim(ClaimTypes.Name, login),
                new Claim(ClaimTypes.Role, "Admin")
            },
            expires: expiresAt,
            signingCredentials: new SigningCredentials(Key, SecurityAlgorithms.HmacSha256));

        return (new JwtSecurityTokenHandler().WriteToken(token), expiresAt);
    }

    public static CookieOptions CookieOptions(bool isDevelopment, DateTime expiresAt) => new()
    {
        HttpOnly = true,
        Secure = !isDevelopment,
        SameSite = isDevelopment ? SameSiteMode.Lax : SameSiteMode.None,
        Path = "/",
        Expires = expiresAt
    };
}
