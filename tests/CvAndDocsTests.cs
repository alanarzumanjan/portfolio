using System.Net;
using System.Net.Http.Headers;
using System.Net.Http.Json;
using System.Text;

public class CvAndDocsTests : IClassFixture<PortfolioFactory>
{
    private readonly PortfolioFactory _factory;

    public CvAndDocsTests(PortfolioFactory factory)
    {
        _factory = factory;
    }

    private static MultipartFormDataContent PdfForm(byte[] data, string fileName)
    {
        var content = new ByteArrayContent(data);
        content.Headers.ContentType = new MediaTypeHeaderValue("application/pdf");
        return new MultipartFormDataContent { { content, "file", fileName } };
    }

    [Fact]
    public async Task Cv_from_wwwroot_is_imported_and_downloadable()
    {
        var response = await _factory.Client().GetAsync("/cv");

        Assert.Equal(HttpStatusCode.OK, response.StatusCode);
        Assert.Equal("application/pdf", response.Content.Headers.ContentType?.MediaType);
        Assert.Equal("attachment", response.Content.Headers.ContentDisposition?.DispositionType);

        var bytes = await response.Content.ReadAsByteArrayAsync();
        Assert.Equal("%PDF-", Encoding.ASCII.GetString(bytes, 0, 5));
    }

    [Fact]
    public async Task Admin_can_replace_cv_guest_cannot()
    {
        var pdf = Encoding.ASCII.GetBytes("%PDF-1.4\nnew cv\n%%EOF");

        var guest = await _factory.Client().PostAsync("/cv", PdfForm(pdf, "guest.pdf"));
        Assert.Equal(HttpStatusCode.Unauthorized, guest.StatusCode);

        var admin = await _factory.AdminClient();
        var upload = await admin.PostAsync("/cv", PdfForm(pdf, "Alan_CV_2027.pdf"));
        Assert.Equal(HttpStatusCode.OK, upload.StatusCode);

        var info = (await (await _factory.Client().GetAsync("/cv/info")).Json()).Data();
        Assert.Equal("Alan_CV_2027.pdf", info.GetProperty("fileName").GetString());

        var download = await _factory.Client().GetAsync("/cv");
        Assert.Equal(pdf, await download.Content.ReadAsByteArrayAsync());
        Assert.Equal("Alan_CV_2027.pdf", download.Content.Headers.ContentDisposition?.FileName?.Trim('"'));
    }

    [Fact]
    public async Task Fake_pdf_is_rejected()
    {
        var admin = await _factory.AdminClient();

        var notPdf = await admin.PostAsync("/cv", PdfForm(Encoding.ASCII.GetBytes("hello"), "cv.pdf"));
        Assert.Equal(HttpStatusCode.BadRequest, notPdf.StatusCode);

        var wrongExtension = await admin.PostAsync("/cv", PdfForm(Encoding.ASCII.GetBytes("%PDF-1.4"), "cv.exe"));
        Assert.Equal(HttpStatusCode.BadRequest, wrongExtension.StatusCode);
    }

    [Fact]
    public async Task Project_case_study_is_saved()
    {
        var admin = await _factory.AdminClient();
        var created = await (await admin.PostAsJsonAsync("/projects", new { title = "With case", caseStudy = "### Problem\nSlow site" })).Json();
        var id = created.Data().GetProperty("id").GetString();

        await admin.PatchAsJsonAsync($"/projects/{id}", new { caseStudy = "### Problem\nFixed" });

        var project = (await (await _factory.Client().GetAsync($"/projects/{id}")).Json()).Data();
        Assert.Equal("### Problem\nFixed", project.GetProperty("caseStudy").GetString());
        Assert.False(project.TryGetProperty("reviews", out _));
    }

    [Fact]
    public async Task Public_api_docs_are_available()
    {
        var spec = await _factory.Client().GetAsync("/swagger/v1/swagger.json");
        Assert.Equal(HttpStatusCode.OK, spec.StatusCode);
        Assert.Contains("/projects", (await spec.Content.ReadAsStringAsync()).ToLowerInvariant());

        var docs = await _factory.Client().GetAsync("/docs/index.html");
        Assert.Equal(HttpStatusCode.OK, docs.StatusCode);
        Assert.Contains("redoc", (await docs.Content.ReadAsStringAsync()).ToLowerInvariant());
    }

    [Fact]
    public async Task Login_is_rate_limited()
    {
        var client = _factory.Client();
        for (var i = 0; i < 5; i++)
            await client.PostAsJsonAsync("/auth/login", new { login = "x", password = "y" });

        var blocked = await client.PostAsJsonAsync("/auth/login", new { login = "x", password = "y" });
        Assert.Equal(HttpStatusCode.TooManyRequests, blocked.StatusCode);
    }
}
