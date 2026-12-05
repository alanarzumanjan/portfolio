using System.Security.Cryptography;
using System.Text;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.AspNetCore.RateLimiting;

namespace Controllers;

[ApiController]
[Route("[controller]")]
[Produces("application/json")]
public class AuthController : ControllerBase
{
    private readonly JwtService _jwt;
    private readonly IWebHostEnvironment _env;

    public AuthController(JwtService jwt, IWebHostEnvironment env)
    {
        this._jwt = jwt;
        this._env = env;
    }

    [HttpPost("login")]
    [EnableRateLimiting(RateLimits.Login)]
    [ProducesResponseType(StatusCodes.Status200OK)]
    [ProducesResponseType(StatusCodes.Status401Unauthorized)]
    [ProducesResponseType(StatusCodes.Status503ServiceUnavailable)]
    public ActionResult Login([FromBody] LoginDTO request)
    {
        var adminLogin = Environment.GetEnvironmentVariable("ADMIN_LOGIN")
            ?? Environment.GetEnvironmentVariable("SWAGGER_ADMIN_LOGIN");
        var adminPassword = Environment.GetEnvironmentVariable("ADMIN_PASSWORD")
            ?? Environment.GetEnvironmentVariable("SWAGGER_ADMIN_PASSWORD");

        if (string.IsNullOrEmpty(adminLogin) || string.IsNullOrEmpty(adminPassword))
        {
            Console.WriteLine("❌ Admin login is disabled: ADMIN_LOGIN / ADMIN_PASSWORD are not set.");
            return StatusCode(503, "Admin login is not configured.");
        }

        var loginOk = SecureEquals(request.Login ?? "", adminLogin);
        var passwordOk = SecureEquals(request.Password ?? "", adminPassword);

        if (!(loginOk & passwordOk))
        {
            Console.WriteLine("> Admin login failed");
            return Unauthorized("Wrong login or password.");
        }

        var (token, expiresAt) = _jwt.CreateToken(adminLogin);
        Response.Cookies.Append(JwtService.CookieName, token, JwtService.CookieOptions(_env.IsDevelopment(), expiresAt));

        var message = "> Admin logged in";
        Console.WriteLine(message);
        return Ok(new { message, data = new { token, expiresAt } });
    }

    [HttpPost("logout")]
    public ActionResult Logout()
    {
        Response.Cookies.Delete(JwtService.CookieName, JwtService.CookieOptions(_env.IsDevelopment(), DateTime.UtcNow));

        var message = "> Admin logged out";
        Console.WriteLine(message);
        return Ok(new { message });
    }

    [Authorize(Roles = "Admin")]
    [HttpGet("me")]
    public ActionResult Me()
    {
        return Ok(new { message = "> Admin token is valid", data = new { login = User.Identity?.Name } });
    }

    private static bool SecureEquals(string a, string b)
    {
        var hashA = SHA256.HashData(Encoding.UTF8.GetBytes(a));
        var hashB = SHA256.HashData(Encoding.UTF8.GetBytes(b));
        return CryptographicOperations.FixedTimeEquals(hashA, hashB);
    }
}
