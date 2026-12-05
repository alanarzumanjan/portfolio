using System.Net;
using System.Net.Http.Json;

public class SectionsTests : IClassFixture<PortfolioFactory>
{
    private readonly PortfolioFactory _factory;

    public SectionsTests(PortfolioFactory factory)
    {
        _factory = factory;
    }

    [Fact]
    public async Task Default_sections_are_seeded()
    {
        var sections = (await (await _factory.Client().GetAsync("/sections")).Json()).Data();
        var keys = sections.EnumerateArray().Select(s => s.GetProperty("key").GetString()).ToList();

        Assert.Contains("skills", keys);
        Assert.Contains("about", keys);
        Assert.Contains("concepts", keys);
        Assert.Contains("home-tagline", keys);
        Assert.Contains("home-intro", keys);

        var skills = (await (await _factory.Client().GetAsync("/sections/skills")).Json()).Data();
        Assert.Contains("### Programming Languages", skills.GetProperty("content").GetString());
    }

    [Fact]
    public async Task Guest_cannot_edit_section()
    {
        var response = await _factory.Client().PutAsJsonAsync("/sections/about", new { content = "Hacked" });
        Assert.Equal(HttpStatusCode.Unauthorized, response.StatusCode);
    }

    [Fact]
    public async Task Admin_can_edit_section()
    {
        var admin = await _factory.AdminClient();
        var response = await admin.PutAsJsonAsync("/sections/concepts", new { content = "  - **New:** concept  " });
        Assert.Equal(HttpStatusCode.OK, response.StatusCode);

        var section = (await (await _factory.Client().GetAsync("/sections/concepts")).Json()).Data();
        Assert.Equal("- **New:** concept", section.GetProperty("content").GetString());
    }

    [Fact]
    public async Task Unknown_or_too_long_section_is_rejected()
    {
        var admin = await _factory.AdminClient();

        Assert.Equal(HttpStatusCode.NotFound, (await admin.PutAsJsonAsync("/sections/nope", new { content = "text" })).StatusCode);
        Assert.Equal(HttpStatusCode.BadRequest, (await admin.PutAsJsonAsync("/sections/about", new { content = new string('a', 20001) })).StatusCode);
        Assert.Equal(HttpStatusCode.BadRequest, (await admin.PutAsJsonAsync("/sections/about", new { })).StatusCode);
    }
}
