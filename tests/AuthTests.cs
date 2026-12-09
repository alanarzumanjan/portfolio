using System.Net;
using System.Net.Http.Json;

public class AuthTests : IClassFixture<PortfolioFactory>
{
    private readonly PortfolioFactory _factory;

    public AuthTests(PortfolioFactory factory)
    {
        _factory = factory;
    }

    [Fact]
    public async Task Login_with_wrong_password_returns_401()
    {
        var client = _factory.Client();
        var response = await client.PostAsJsonAsync("/auth/login", new { login = PortfolioFactory.AdminLogin, password = "wrong" });
        Assert.Equal(HttpStatusCode.Unauthorized, response.StatusCode);
    }

    [Fact]
    public async Task Login_sets_httponly_cookie_and_me_works_with_it()
    {
        var client = _factory.Client();
        var login = await client.PostAsJsonAsync("/auth/login", new { login = PortfolioFactory.AdminLogin, password = PortfolioFactory.AdminPassword });

        Assert.Equal(HttpStatusCode.OK, login.StatusCode);
        var cookie = Assert.Single(login.Headers.GetValues("Set-Cookie"), c => c.StartsWith("admin_token="));
        Assert.Contains("httponly", cookie.ToLowerInvariant());
        Assert.False((await login.Json()).Data().TryGetProperty("token", out _));

        var me = await client.GetAsync("/auth/me");
        Assert.Equal(HttpStatusCode.OK, me.StatusCode);
    }

    [Fact]
    public async Task Cookie_without_csrf_header_cannot_change_data()
    {
        var client = _factory.Client();
        await client.PostAsJsonAsync("/auth/login", new { login = PortfolioFactory.AdminLogin, password = PortfolioFactory.AdminPassword });

        var withoutHeader = await client.PostAsJsonAsync("/projects", new { title = "CSRF" });
        Assert.Equal(HttpStatusCode.Unauthorized, withoutHeader.StatusCode);

        client.DefaultRequestHeaders.Add("X-Requested-With", "XMLHttpRequest");
        var withHeader = await client.PostAsJsonAsync("/projects", new { title = "With header" });
        Assert.Equal(HttpStatusCode.OK, withHeader.StatusCode);

        var id = (await withHeader.Json()).Data().GetProperty("id").GetString();
        await client.DeleteAsync($"/projects/{id}");
    }

    [Fact]
    public async Task Logout_removes_cookie()
    {
        var client = _factory.Client();
        await client.PostAsJsonAsync("/auth/login", new { login = PortfolioFactory.AdminLogin, password = PortfolioFactory.AdminPassword });
        await client.PostAsync("/auth/logout", null);

        var me = await client.GetAsync("/auth/me");
        Assert.Equal(HttpStatusCode.Unauthorized, me.StatusCode);
    }

    [Fact]
    public async Task Health_is_ok()
    {
        var response = await _factory.Client().GetAsync("/health");
        Assert.Equal(HttpStatusCode.OK, response.StatusCode);
    }
}
