using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace Controllers;

[ApiController]
[Route("[controller]")]
public class CvController : ControllerBase
{
    private readonly DocumentService _documents;
    public CvController(DocumentService documents)
    {
        this._documents = documents;
    }

    [HttpGet]
    public async Task<ActionResult> DownloadCv()
    {
        try
        {
            var cv = await _documents.GetAsync(DocumentService.CvKey);
            if (cv == null)
                return NotFound("CV is not uploaded yet.");

            Response.Headers.CacheControl = "no-cache";
            Console.WriteLine("> CV is downloaded");
            return File(cv.Data, cv.ContentType, cv.FileName);
        }
        catch (Exception ex)
        {
            Console.WriteLine($"❌ Failed to download CV: {ex.Message}");
            return StatusCode(500, "Failed to download CV.");
        }
    }

    [HttpGet("info")]
    [Produces("application/json")]
    public async Task<ActionResult<DocumentInfoDTO>> GetCvInfo()
    {
        try
        {
            var result = await _documents.GetInfoAsync(DocumentService.CvKey);
            return this.ToResponse(result, "> CV info is showed");
        }
        catch (Exception ex)
        {
            Console.WriteLine($"❌ Failed to show CV info: {ex.Message}");
            return StatusCode(500, "Failed to show CV info.");
        }
    }

    [Authorize(Roles = "Admin")]
    [HttpPost]
    [Consumes("multipart/form-data")]
    [Produces("application/json")]
    [RequestSizeLimit(DocumentService.MaxPdfSize + 1024 * 1024)]
    public async Task<ActionResult<DocumentInfoDTO>> UploadCv(IFormFile file)
    {
        try
        {
            var result = await _documents.SavePdfAsync(DocumentService.CvKey, file);
            return this.ToResponse(result, $"> CV {result.Data?.FileName} is uploaded ({result.Data?.Size / 1024} KB)");
        }
        catch (Exception ex)
        {
            Console.WriteLine($"❌ Failed to upload CV: {ex.Message}");
            return StatusCode(500, "Failed to upload CV.");
        }
    }
}
