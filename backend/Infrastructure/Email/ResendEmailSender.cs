using System.Net.Http.Headers;
using System.Text;
using System.Text.Json;

public class ResendEmailSender : IEmailSender
{
    private readonly HttpClient _http;
    private readonly string _from;
    private readonly string _to;

    public string Name => "Resend";

    public ResendEmailSender(HttpClient http, string apiKey, string from, string to)
    {
        _http = http;
        _http.BaseAddress = new Uri(Environment.GetEnvironmentVariable("RESEND_API_URL") ?? "https://api.resend.com");
        _http.DefaultRequestHeaders.Authorization = new AuthenticationHeaderValue("Bearer", apiKey);
        _http.Timeout = TimeSpan.FromSeconds(15);
        _from = from;
        _to = to;
    }

    public async Task SendAsync(ContactEmail email, CancellationToken ct = default)
    {
        var payload = JsonSerializer.Serialize(new
        {
            from = _from,
            to = new[] { _to },
            subject = email.Subject,
            text = email.Text,
            reply_to = $"{email.ReplyToName} <{email.ReplyToEmail}>"
        });

        using var content = new StringContent(payload, Encoding.UTF8, "application/json");
        var response = await _http.PostAsync("/emails", content, ct);

        if (!response.IsSuccessStatusCode)
        {
            var body = await response.Content.ReadAsStringAsync(ct);
            throw new InvalidOperationException($"Resend {(int)response.StatusCode}: {body}");
        }
    }
}
