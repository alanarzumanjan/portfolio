using System.Net;
using System.Net.Http.Json;

public class ContactsTests : IClassFixture<PortfolioFactory>
{
    private readonly PortfolioFactory _factory;

    public ContactsTests(PortfolioFactory factory)
    {
        _factory = factory;
    }

    [Fact]
    public async Task Message_is_saved_even_if_email_fails()
    {
        _factory.Email.ShouldFail = true;
        var response = await _factory.Client().PostAsJsonAsync("/contacts", new { name = "Gena", email = "gena@example.com", message = "Saved anyway" });
        _factory.Email.ShouldFail = false;

        Assert.Equal(HttpStatusCode.OK, response.StatusCode);

        var admin = await _factory.AdminClient();
        var list = await (await admin.GetAsync("/contacts")).Json();
        var message = list.Data().EnumerateArray().Single(m => m.GetProperty("name").GetString() == "Gena");

        Assert.False(message.GetProperty("emailSent").GetBoolean());
        Assert.Contains("Fake email provider is down", message.GetProperty("emailError").GetString());

        var resend = await admin.PostAsync($"/contacts/{message.GetProperty("id").GetString()}/resend", null);
        Assert.True((await resend.Json()).Data().GetProperty("emailSent").GetBoolean());
    }

    [Fact]
    public async Task Email_has_visitor_in_reply_to()
    {
        await _factory.Client().PostAsJsonAsync("/contacts", new { name = "Egor", email = "egor@example.com", message = "Hello there" });

        var email = _factory.Email.Sent.Last();
        Assert.Equal("egor@example.com", email.ReplyToEmail);
        Assert.Contains("Hello there", email.Text);
    }

    [Fact]
    public async Task Guest_cannot_read_messages()
    {
        Assert.Equal(HttpStatusCode.Unauthorized, (await _factory.Client().GetAsync("/contacts")).StatusCode);
    }

    [Fact]
    public async Task Rate_limit_is_per_real_client_ip()
    {
        var first = _factory.Client("7.7.7.7");
        var second = _factory.Client("8.8.8.8");
        var body = new { name = "Spam", email = "spam@example.com", message = "spam spam" };

        for (var i = 0; i < 3; i++)
            Assert.Equal(HttpStatusCode.OK, (await first.PostAsJsonAsync("/contacts", body)).StatusCode);

        Assert.Equal(HttpStatusCode.TooManyRequests, (await first.PostAsJsonAsync("/contacts", body)).StatusCode);
        Assert.Equal(HttpStatusCode.OK, (await second.PostAsJsonAsync("/contacts", body)).StatusCode);
    }
}
