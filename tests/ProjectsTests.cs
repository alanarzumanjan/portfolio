using System.Net;
using System.Net.Http.Headers;
using System.Net.Http.Json;

public class ProjectsTests : IClassFixture<PortfolioFactory>
{
    private static readonly byte[] Png = Convert.FromHexString(
        "89504E470D0A1A0A0000000D49484452000000010000000108060000001F15C4890000000D4944415478DA63F8CFC0F01F0005000201FF7C4F94F10000000049454E44AE426082");

    private readonly PortfolioFactory _factory;

    public ProjectsTests(PortfolioFactory factory)
    {
        _factory = factory;
    }

    private static MultipartFormDataContent ImageForm(byte[] data, string fileName)
    {
        var file = new ByteArrayContent(data);
        file.Headers.ContentType = new MediaTypeHeaderValue("application/octet-stream");
        return new MultipartFormDataContent { { file, "file", fileName } };
    }

    private static async Task<string> Upload(HttpClient admin, byte[] data)
    {
        var response = await admin.PostAsync("/projects/image", ImageForm(data, "shot.png"));
        response.EnsureSuccessStatusCode();
        return (await response.Json()).Data().GetProperty("imageUrl").GetString()!;
    }

    [Fact]
    public async Task Guest_cannot_create_update_or_delete()
    {
        var guest = _factory.Client();
        var admin = await _factory.AdminClient();
        var created = await admin.PostAsJsonAsync("/projects", new { title = "Guest test" });
        var id = (await created.Json()).Data().GetProperty("id").GetString();

        Assert.Equal(HttpStatusCode.Unauthorized, (await guest.PostAsJsonAsync("/projects", new { title = "x" })).StatusCode);
        Assert.Equal(HttpStatusCode.Unauthorized, (await guest.PatchAsJsonAsync($"/projects/{id}", new { title = "x" })).StatusCode);
        Assert.Equal(HttpStatusCode.Unauthorized, (await guest.DeleteAsync($"/projects/{id}")).StatusCode);
        Assert.Equal(HttpStatusCode.Unauthorized, (await guest.PostAsync("/projects/image", ImageForm(Png, "a.png"))).StatusCode);

        await admin.DeleteAsync($"/projects/{id}");
    }

    [Fact]
    public async Task Admin_can_create_edit_and_delete_project()
    {
        var admin = await _factory.AdminClient();

        var empty = await admin.PostAsJsonAsync("/projects", new { title = " " });
        Assert.Equal(HttpStatusCode.BadRequest, empty.StatusCode);

        var created = await admin.PostAsJsonAsync("/projects", new { title = "Test project", category = "Web Applications" });
        Assert.Equal(HttpStatusCode.OK, created.StatusCode);
        var id = (await created.Json()).Data().GetProperty("id").GetString();

        var edited = (await (await admin.PatchAsJsonAsync($"/projects/{id}", new { title = "Edited" })).Json()).Data();
        Assert.Equal("Edited", edited.GetProperty("title").GetString());
        Assert.Equal("Web Applications", edited.GetProperty("category").GetString());

        Assert.Equal(HttpStatusCode.OK, (await admin.DeleteAsync($"/projects/{id}")).StatusCode);
        Assert.Equal(HttpStatusCode.NotFound, (await admin.GetAsync($"/projects/{id}")).StatusCode);
    }

    [Fact]
    public async Task Uploaded_image_is_stored_in_database_and_cached()
    {
        var admin = await _factory.AdminClient();
        var url = await Upload(admin, Png);

        Assert.Matches(@"^/images/[0-9a-f-]{36}$", url);

        var image = await _factory.Client().GetAsync(url);
        Assert.Equal(HttpStatusCode.OK, image.StatusCode);
        Assert.Equal("image/png", image.Content.Headers.ContentType?.MediaType);
        Assert.Contains("immutable", image.Headers.CacheControl?.ToString());
        Assert.Equal(Png, await image.Content.ReadAsByteArrayAsync());
    }

    [Fact]
    public async Task Fake_or_wrong_images_are_rejected()
    {
        var admin = await _factory.AdminClient();

        var fake = await admin.PostAsync("/projects/image", ImageForm("<script>alert(1)</script>"u8.ToArray(), "evil.png"));
        Assert.Equal(HttpStatusCode.BadRequest, fake.StatusCode);

        var html = await admin.PostAsync("/projects/image", ImageForm(Png, "evil.html"));
        Assert.Equal(HttpStatusCode.BadRequest, html.StatusCode);

        var big = await admin.PostAsync("/projects/image", ImageForm(Png.Concat(new byte[5 * 1024 * 1024]).ToArray(), "big.png"));
        Assert.Equal(HttpStatusCode.BadRequest, big.StatusCode);
    }

    [Fact]
    public async Task Old_image_is_deleted_when_replaced_or_project_deleted()
    {
        var admin = await _factory.AdminClient();
        var first = await Upload(admin, Png);
        var second = await Upload(admin, Png);

        var created = await admin.PostAsJsonAsync("/projects", new { title = "Images", imageUrl = first });
        var id = (await created.Json()).Data().GetProperty("id").GetString();

        await admin.PatchAsJsonAsync($"/projects/{id}", new { imageUrl = second });
        Assert.Equal(HttpStatusCode.NotFound, (await admin.GetAsync(first)).StatusCode);
        Assert.Equal(HttpStatusCode.OK, (await admin.GetAsync(second)).StatusCode);

        await admin.DeleteAsync($"/projects/{id}");
        Assert.Equal(HttpStatusCode.NotFound, (await admin.GetAsync(second)).StatusCode);
    }

    [Fact]
    public async Task Shared_image_is_kept_while_used_by_another_project()
    {
        var admin = await _factory.AdminClient();
        var url = await Upload(admin, Png);

        var a = (await (await admin.PostAsJsonAsync("/projects", new { title = "A", imageUrl = url })).Json()).Data().GetProperty("id").GetString();
        var b = (await (await admin.PostAsJsonAsync("/projects", new { title = "B", imageUrl = url })).Json()).Data().GetProperty("id").GetString();

        await admin.DeleteAsync($"/projects/{a}");
        Assert.Equal(HttpStatusCode.OK, (await admin.GetAsync(url)).StatusCode);

        await admin.DeleteAsync($"/projects/{b}");
        Assert.Equal(HttpStatusCode.NotFound, (await admin.GetAsync(url)).StatusCode);
    }

    [Fact]
    public async Task Projects_are_listed_by_sort_order()
    {
        var admin = await _factory.AdminClient();

        var last = (await (await admin.PostAsJsonAsync("/projects", new { title = "Order last" })).Json()).Data();
        var first = (await (await admin.PostAsJsonAsync("/projects", new { title = "Order first", sortOrder = 0 })).Json()).Data();
        Assert.True(last.GetProperty("sortOrder").GetInt32() > 0);

        var titles = (await (await _factory.Client().GetAsync("/projects")).Json()).Data()
            .EnumerateArray().Select(p => p.GetProperty("title").GetString()).ToList();
        Assert.Equal("Order first", titles.First());
        Assert.Equal("Order last", titles.Last());

        await admin.DeleteAsync($"/projects/{last.GetProperty("id").GetString()}");
        await admin.DeleteAsync($"/projects/{first.GetProperty("id").GetString()}");
    }

    [Theory]
    [InlineData("liveUrl", "javascript:alert(1)")]
    [InlineData("liveUrl", "http://example.com")]
    [InlineData("githubUrl", "ftp://github.com/user/repo")]
    [InlineData("imageUrl", "/images/../secret")]
    [InlineData("imageUrl", "data:image/png;base64,AAAA")]
    public async Task Unsafe_urls_are_rejected(string field, string value)
    {
        var admin = await _factory.AdminClient();
        var body = new Dictionary<string, string> { ["title"] = "Unsafe url", [field] = value };

        var response = await admin.PostAsJsonAsync("/projects", body);

        Assert.Equal(HttpStatusCode.BadRequest, response.StatusCode);
    }

    [Fact]
    public async Task Https_links_image_paths_and_empty_values_are_accepted()
    {
        var admin = await _factory.AdminClient();

        var response = await admin.PostAsJsonAsync("/projects", new
        {
            title = "Safe urls",
            githubUrl = "https://github.com/user/repo",
            liveUrl = "",
            imageUrl = "/images/" + Guid.NewGuid()
        });

        Assert.Equal(HttpStatusCode.OK, response.StatusCode);
    }

    [Fact]
    public async Task Readme_endpoint_is_removed()
    {
        var admin = await _factory.AdminClient();
        var created = await (await admin.PostAsJsonAsync("/projects", new { title = "No readme", githubUrl = "https://github.com/user/repo" })).Json();
        var id = created.Data().GetProperty("id").GetString();

        var response = await _factory.Client().GetAsync($"/projects/{id}/readme");

        Assert.Equal(HttpStatusCode.NotFound, response.StatusCode);
    }
}
