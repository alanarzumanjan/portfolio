using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;

namespace Controllers;

[ApiController]
[Route("[controller]")]
public class ImagesController : ControllerBase
{
    private readonly AppDbContext _db;
    public ImagesController(AppDbContext db)
    {
        this._db = db;
    }

    [HttpGet("{id:guid}")]
    public async Task<ActionResult> GetImage(Guid id)
    {
        try
        {
            var image = await _db.ProjectImages
                .AsNoTracking()
                .FirstOrDefaultAsync(i => i.Id == id);

            if (image == null)
                return NotFound("Image not found.");

            Response.Headers.CacheControl = "public, max-age=31536000, immutable";
            return File(image.Data, image.ContentType);
        }
        catch (Exception ex)
        {
            Console.WriteLine($"❌ Failed to show image: {ex.Message}");
            return StatusCode(500, "Failed to show image.");
        }
    }
}
