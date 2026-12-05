using System.Text.Json;

public class TurnstileVerifier : ICaptchaVerifier
{
    public const string ClientName = "turnstile";

    private readonly IHttpClientFactory _httpFactory;
    private readonly string? _secret;

    public TurnstileVerifier(IHttpClientFactory httpFactory)
    {
        this._httpFactory = httpFactory;
        this._secret = Environment.GetEnvironmentVariable("TURNSTILE_SECRET_KEY");
    }

    public bool Enabled => !string.IsNullOrWhiteSpace(_secret);

    public async Task<bool> VerifyAsync(string? token, string? remoteIp, CancellationToken ct = default)
    {
        if (!Enabled)
            return true;

        if (string.IsNullOrWhiteSpace(token))
            return false;

        var form = new Dictionary<string, string>
        {
            ["secret"] = _secret!,
            ["response"] = token
        };
        if (!string.IsNullOrEmpty(remoteIp))
            form["remoteip"] = remoteIp;

        try
        {
            var client = _httpFactory.CreateClient(ClientName);
            var response = await client.PostAsync("turnstile/v0/siteverify", new FormUrlEncodedContent(form), ct);
            var json = await response.Content.ReadFromJsonAsync<JsonElement>(ct);
            return json.TryGetProperty("success", out var success) && success.GetBoolean();
        }
        catch (Exception ex)
        {
            Console.WriteLine($"❌ Turnstile check failed: {ex.Message}");
            return false;
        }
    }
}
