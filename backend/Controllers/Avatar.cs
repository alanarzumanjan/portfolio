using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace Controllers;

[ApiController]
[Route("[controller]")]
public class AvatarController : ControllerBase
{
    private readonly DocumentService _documents;
    public AvatarController(DocumentService documents)
    {
        this._documents = documents;
    }

    [HttpGet]
    public async Task<ActionResult> GetAvatar()
    {
        try
        {
            var avatar = await _documents.GetAsync(DocumentService.AvatarKey);
            if (avatar == null)
                return NotFound("Avatar is not uploaded yet.");

            Response.Headers.CacheControl = Request.Query.ContainsKey("v")
                ? "public, max-age=31536000, immutable"
                : "no-cache";
            return File(avatar.Data, avatar.ContentType);
        }
        catch (Exception ex)
        {
            Console.WriteLine($"❌ Failed to show avatar: {ex.Message}");
            return StatusCode(500, "Failed to show avatar.");
        }
    }

    [HttpGet("info")]
    [Produces("application/json")]
    public async Task<ActionResult<DocumentInfoDTO>> GetAvatarInfo()
    {
        try
        {
            var result = await _documents.GetInfoAsync(DocumentService.AvatarKey);
            return this.ToResponse(result, "> Avatar info is showed");
        }
        catch (Exception ex)
        {
            Console.WriteLine($"❌ Failed to show avatar info: {ex.Message}");
            return StatusCode(500, "Failed to show avatar info.");
        }
    }

    [Authorize(Roles = "Admin")]
    [HttpPost]
    [Consumes("multipart/form-data")]
    [Produces("application/json")]
    [RequestSizeLimit(ImageService.MaxImageSize + 1024 * 1024)]
    public async Task<ActionResult<DocumentInfoDTO>> UploadAvatar(IFormFile file)
    {
        try
        {
            var result = await _documents.SaveImageAsync(DocumentService.AvatarKey, file);
            return this.ToResponse(result, $"> Avatar {result.Data?.FileName} is uploaded ({result.Data?.Size / 1024} KB)");
        }
        catch (Exception ex)
        {
            Console.WriteLine($"❌ Failed to upload avatar: {ex.Message}");
            return StatusCode(500, "Failed to upload avatar.");
        }
    }
}
