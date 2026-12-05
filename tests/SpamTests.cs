using System.Net;
using System.Net.Http.Json;

public class SpamTests : IClassFixture<PortfolioFactory>
{
    private readonly PortfolioFactory _factory;

    public SpamTests(PortfolioFactory factory)
    {
        _factory = factory;
    }

    private async Task<string> CreateProject()
    {
        var admin = await _factory.AdminClient();
        var created = await (await admin.PostAsJsonAsync("/projects", new { title = "Spam target" })).Json();
        return created.Data().GetProperty("id").GetString()!;
    }

    [Fact]
    public async Task Honeypot_contact_is_not_saved()
    {
        var response = await _factory.Client().PostAsJsonAsync("/contacts", new { name = "Bot", email = "bot@example.com", message = "Buy now!!!", website = "http://spam.example" });
        Assert.Equal(HttpStatusCode.OK, response.StatusCode);

        var admin = await _factory.AdminClient();
        var list = await (await admin.GetAsync("/contacts")).Json();
        Assert.DoesNotContain(list.Data().EnumerateArray(), m => m.GetProperty("name").GetString() == "Bot");
    }

    [Fact]
    public async Task Honeypot_review_is_not_saved()
    {
        var projectId = await CreateProject();
        var response = await _factory.Client().PostAsJsonAsync($"/reviews/{projectId}", new { username = "Bot", comment = "spam", website = "x" });
        Assert.Equal(HttpStatusCode.OK, response.StatusCode);

        var reviews = await (await _factory.Client().GetAsync($"/reviews/project/{projectId}")).Json();
        Assert.Equal(0, reviews.GetArrayLength());
    }

    [Fact]
    public async Task Captcha_is_checked_when_enabled()
    {
        var projectId = await CreateProject();
        _factory.Captcha.Enabled = true;

        try
        {
            var noToken = await _factory.Client().PostAsJsonAsync("/contacts", new { name = "Human", email = "human@example.com", message = "Hello there" });
            Assert.Equal(HttpStatusCode.BadRequest, noToken.StatusCode);

            var badReview = await _factory.Client().PostAsJsonAsync($"/reviews/{projectId}", new { username = "Human", comment = "Nice", captchaToken = "bad" });
            Assert.Equal(HttpStatusCode.BadRequest, badReview.StatusCode);

            var goodReview = await _factory.Client().PostAsJsonAsync($"/reviews/{projectId}", new { username = "Human", comment = "Nice", captchaToken = "good-token" });
            Assert.Equal(HttpStatusCode.OK, goodReview.StatusCode);
        }
        finally
        {
            _factory.Captcha.Enabled = false;
        }
    }
}
