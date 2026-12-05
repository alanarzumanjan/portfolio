using System.Net.Http.Headers;
using System.Net.Http.Json;
using System.Text.Json;
using Microsoft.AspNetCore.Hosting;
using Microsoft.AspNetCore.Mvc.Testing;
using Microsoft.AspNetCore.TestHost;
using Microsoft.Extensions.DependencyInjection;
using Microsoft.Extensions.DependencyInjection.Extensions;
using Npgsql;

[assembly: CollectionBehavior(DisableTestParallelization = true)]

public class FakeEmailSender : IEmailSender
{
    public string Name => "Fake";
    public bool ShouldFail { get; set; }
    public List<ContactEmail> Sent { get; } = new();

    public Task SendAsync(ContactEmail email, CancellationToken ct = default)
    {
        if (ShouldFail)
            throw new InvalidOperationException("Fake email provider is down");

        Sent.Add(email);
        return Task.CompletedTask;
    }
}

public class FakeCaptcha : ICaptchaVerifier
{
    public bool Enabled { get; set; }

    public Task<bool> VerifyAsync(string? token, string? remoteIp, CancellationToken ct = default)
    {
        return Task.FromResult(!Enabled || token == "good-token");
    }
}

public class PortfolioFactory : WebApplicationFactory<Program>, IAsyncLifetime
{
    public const string AdminLogin = "test-admin";
    public const string AdminPassword = "test-password-123";

    public FakeEmailSender Email { get; } = new();
    public FakeCaptcha Captcha { get; } = new();
    private readonly string _database = $"portfolio_test_{Guid.NewGuid():N}";
    private int _ipCounter;

    public PortfolioFactory()
    {
        Environment.SetEnvironmentVariable("PGHOST", Environment.GetEnvironmentVariable("TEST_PGHOST") ?? "localhost");
        Environment.SetEnvironmentVariable("PGPORT", Environment.GetEnvironmentVariable("TEST_PGPORT") ?? "5432");
        Environment.SetEnvironmentVariable("PGUSER", Environment.GetEnvironmentVariable("TEST_PGUSER") ?? "postgres");
        Environment.SetEnvironmentVariable("PGPASSWORD", Environment.GetEnvironmentVariable("TEST_PGPASSWORD") ?? "postgres");
        Environment.SetEnvironmentVariable("PGDATABASE", _database);
        Environment.SetEnvironmentVariable("ADMIN_LOGIN", AdminLogin);
        Environment.SetEnvironmentVariable("ADMIN_PASSWORD", AdminPassword);
        Environment.SetEnvironmentVariable("JWT_SECRET", "test-secret-test-secret-test-secret-1234");
        Environment.SetEnvironmentVariable("TRUST_PROXY_HEADERS", "true");
    }

    protected override void ConfigureWebHost(IWebHostBuilder builder)
    {
        builder.UseEnvironment("Development");
        builder.ConfigureTestServices(services =>
        {
            services.RemoveAll<IEmailSender>();
            services.AddSingleton<IEmailSender>(Email);
            services.RemoveAll<ICaptchaVerifier>();
            services.AddSingleton<ICaptchaVerifier>(Captcha);
        });
    }

    public HttpClient Client(string? ip = null)
    {
        var client = CreateClient(new WebApplicationFactoryClientOptions { HandleCookies = true });
        client.DefaultRequestHeaders.Add("X-Forwarded-For", ip ?? NextIp());
        return client;
    }

    public string NextIp() => $"10.0.{Interlocked.Increment(ref _ipCounter) / 250}.{_ipCounter % 250 + 1}";

    public async Task<HttpClient> AdminClient()
    {
        var client = Client();
        var response = await client.PostAsJsonAsync("/auth/login", new { login = AdminLogin, password = AdminPassword });
        response.EnsureSuccessStatusCode();

        var json = await response.Content.ReadFromJsonAsync<JsonElement>();
        var token = json.GetProperty("data").GetProperty("token").GetString();
        client.DefaultRequestHeaders.Authorization = new AuthenticationHeaderValue("Bearer", token);
        return client;
    }

    public Task InitializeAsync() => Task.CompletedTask;

    public new async Task DisposeAsync()
    {
        await base.DisposeAsync();

        var connection = new NpgsqlConnectionStringBuilder
        {
            Host = Environment.GetEnvironmentVariable("PGHOST"),
            Port = int.Parse(Environment.GetEnvironmentVariable("PGPORT")!),
            Username = Environment.GetEnvironmentVariable("PGUSER"),
            Password = Environment.GetEnvironmentVariable("PGPASSWORD"),
            Database = "postgres"
        };

        NpgsqlConnection.ClearAllPools();
        await using var db = new NpgsqlConnection(connection.ConnectionString);
        await db.OpenAsync();
        await using var cmd = new NpgsqlCommand($"DROP DATABASE IF EXISTS \"{_database}\" WITH (FORCE)", db);
        await cmd.ExecuteNonQueryAsync();
    }
}

public static class JsonExtensions
{
    public static async Task<JsonElement> Json(this HttpResponseMessage response)
    {
        return await response.Content.ReadFromJsonAsync<JsonElement>();
    }

    public static JsonElement Data(this JsonElement json) => json.GetProperty("data");
}
