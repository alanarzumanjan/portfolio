using System.Net;
using System.Net.Http.Headers;
using System.Net.Http.Json;
using System.Text;
using Microsoft.Extensions.DependencyInjection;

public class GalleryAndAvatarTests : IClassFixture<PortfolioFactory>
{
    private static readonly byte[] Png = Convert.FromHexString(
        "89504E470D0A1A0A0000000D49484452000000010000000108060000001F15C4890000000D4944415478DA63F8CFC0F01F0005000201FF7C4F94F10000000049454E44AE426082");

    private readonly PortfolioFactory _factory;

    public GalleryAndAvatarTests(PortfolioFactory factory)
    {
        _factory = factory;
    }

    private static MultipartFormDataContent ImageForm(byte[] data, string fileName, string? caption = null, bool architecture = false)
    {
        var file = new ByteArrayContent(data);
        file.Headers.ContentType = new MediaTypeHeaderValue("application/octet-stream");
        var form = new MultipartFormDataContent { { file, "file", fileName } };
        if (caption != null) form.Add(new StringContent(caption), "caption");
        if (architecture) form.Add(new StringContent("true"), "isArchitecture");
        return form;
    }

    private static async Task<string> CreateProject(HttpClient admin, string title)
    {
        var created = await (await admin.PostAsJsonAsync("/projects", new { title })).Json();
        return created.Data().GetProperty("id").GetString()!;
    }

    [Fact]
    public async Task Admin_can_manage_gallery_guest_can_only_read()
    {
        var admin = await _factory.AdminClient();
        var guest = _factory.Client();
        var id = await CreateProject(admin, "Gallery project");

        Assert.Equal(HttpStatusCode.Unauthorized, (await guest.PostAsync($"/projects/{id}/gallery", ImageForm(Png, "a.png"))).StatusCode);

        var first = await admin.PostAsync($"/projects/{id}/gallery", ImageForm(Png, "a.png", "Dashboard"));
        Assert.Equal(HttpStatusCode.OK, first.StatusCode);
        var firstEntry = (await first.Json()).Data();
        Assert.Equal("Dashboard", firstEntry.GetProperty("caption").GetString());

        var second = (await (await admin.PostAsync($"/projects/{id}/gallery", ImageForm(Png, "b.png", "Diagram", true))).Json()).Data();
        var secondId = second.GetProperty("id").GetString();

        var image = await guest.GetAsync(second.GetProperty("imageUrl").GetString());
        Assert.Equal(HttpStatusCode.OK, image.StatusCode);

        await admin.PatchAsJsonAsync($"/projects/{id}/gallery/{secondId}", new { sortOrder = 0, caption = "Architecture" });

        var list = (await (await guest.GetAsync($"/projects/{id}/gallery")).Json()).Data();
        Assert.Equal(2, list.GetArrayLength());
        Assert.Equal("Architecture", list[0].GetProperty("caption").GetString());
        Assert.True(list[0].GetProperty("isArchitecture").GetBoolean());

        Assert.Equal(HttpStatusCode.Unauthorized, (await guest.DeleteAsync($"/projects/{id}/gallery/{secondId}")).StatusCode);
        Assert.Equal(HttpStatusCode.OK, (await admin.DeleteAsync($"/projects/{id}/gallery/{secondId}")).StatusCode);
        Assert.Equal(HttpStatusCode.NotFound, (await guest.GetAsync(second.GetProperty("imageUrl").GetString())).StatusCode);

        var after = (await (await guest.GetAsync($"/projects/{id}/gallery")).Json()).Data();
        Assert.Equal(1, after.GetArrayLength());
    }

    [Fact]
    public async Task Only_one_architecture_image_per_project()
    {
        var admin = await _factory.AdminClient();
        var id = await CreateProject(admin, "Architecture project");

        await admin.PostAsync($"/projects/{id}/gallery", ImageForm(Png, "a.png", "Old", true));
        var newer = (await (await admin.PostAsync($"/projects/{id}/gallery", ImageForm(Png, "b.png", "New", true))).Json()).Data();

        var list = (await (await _factory.Client().GetAsync($"/projects/{id}/gallery")).Json()).Data();
        var diagrams = list.EnumerateArray().Where(e => e.GetProperty("isArchitecture").GetBoolean()).ToList();
        Assert.Single(diagrams);
        Assert.Equal(newer.GetProperty("id").GetString(), diagrams[0].GetProperty("id").GetString());
    }

    [Fact]
    public async Task Gallery_rejects_invalid_files_and_unknown_projects()
    {
        var admin = await _factory.AdminClient();
        var id = await CreateProject(admin, "Invalid gallery");

        var fake = await admin.PostAsync($"/projects/{id}/gallery", ImageForm(Encoding.ASCII.GetBytes("not an image"), "a.png"));
        Assert.Equal(HttpStatusCode.BadRequest, fake.StatusCode);

        var missing = await admin.PostAsync($"/projects/{Guid.NewGuid()}/gallery", ImageForm(Png, "a.png"));
        Assert.Equal(HttpStatusCode.NotFound, missing.StatusCode);

        var longCaption = await admin.PostAsync($"/projects/{id}/gallery", ImageForm(Png, "a.png", new string('x', 201)));
        Assert.Equal(HttpStatusCode.BadRequest, longCaption.StatusCode);
    }

    [Fact]
    public async Task Gallery_images_survive_orphan_cleanup_and_go_with_project()
    {
        var admin = await _factory.AdminClient();
        var id = await CreateProject(admin, "Cleanup project");
        var entry = (await (await admin.PostAsync($"/projects/{id}/gallery", ImageForm(Png, "a.png"))).Json()).Data();
        var url = entry.GetProperty("imageUrl").GetString();

        using (var scope = _factory.Services.CreateScope())
        {
            var db = scope.ServiceProvider.GetRequiredService<AppDbContext>();
            foreach (var image in db.ProjectImages)
                image.CreatedAt = DateTime.UtcNow.AddDays(-1);
            await db.SaveChangesAsync();
            await scope.ServiceProvider.GetRequiredService<ImageService>().DeleteOrphansAsync();
        }

        Assert.Equal(HttpStatusCode.OK, (await _factory.Client().GetAsync(url)).StatusCode);

        await admin.DeleteAsync($"/projects/{id}");
        Assert.Equal(HttpStatusCode.NotFound, (await _factory.Client().GetAsync(url)).StatusCode);
    }

    [Fact]
    public async Task Admin_can_upload_avatar_guest_cannot()
    {
        var guest = _factory.Client();
        Assert.Equal(HttpStatusCode.Unauthorized, (await guest.PostAsync("/avatar", ImageForm(Png, "me.png"))).StatusCode);

        var admin = await _factory.AdminClient();
        Assert.Equal(HttpStatusCode.BadRequest, (await admin.PostAsync("/avatar", ImageForm(Encoding.ASCII.GetBytes("%PDF-1.4"), "me.png"))).StatusCode);
        Assert.Equal(HttpStatusCode.OK, (await admin.PostAsync("/avatar", ImageForm(Png, "me.png"))).StatusCode);

        var avatar = await guest.GetAsync("/avatar");
        Assert.Equal(HttpStatusCode.OK, avatar.StatusCode);
        Assert.Equal("image/png", avatar.Content.Headers.ContentType?.MediaType);
        Assert.Equal(Png, await avatar.Content.ReadAsByteArrayAsync());

        var info = (await (await guest.GetAsync("/avatar/info")).Json()).Data();
        Assert.Equal("me.png", info.GetProperty("fileName").GetString());
    }
}
