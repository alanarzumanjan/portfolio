using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace Controllers;

[ApiController]
[Route("projects/{projectId:guid}/gallery")]
[Produces("application/json")]
public class GalleryController : ControllerBase
{
    private readonly GalleryService _gallery;
    public GalleryController(GalleryService gallery)
    {
        this._gallery = gallery;
    }

    [HttpGet]
    public async Task<ActionResult<List<GalleryImageResponseDTO>>> GetGallery(Guid projectId)
    {
        try
        {
            var result = await _gallery.GetAsync(projectId);
            return this.ToResponse(result, $"> Gallery of project {projectId} is showed");
        }
        catch (Exception ex)
        {
            Console.WriteLine($"❌ Failed to show gallery: {ex.Message}");
            return StatusCode(500, "Failed to show gallery.");
        }
    }

    [Authorize(Roles = "Admin")]
    [HttpPost]
    [Consumes("multipart/form-data")]
    [RequestSizeLimit(ImageService.MaxImageSize + 1024 * 1024)]
    public async Task<ActionResult<GalleryImageResponseDTO>> AddImage(Guid projectId, [FromForm] GalleryUploadDTO request)
    {
        try
        {
            var result = await _gallery.AddAsync(projectId, request);
            return this.ToResponse(result, $"> Image is added to gallery of project {projectId}");
        }
        catch (Exception ex)
        {
            Console.WriteLine($"❌ Failed to add gallery image: {ex.Message}");
            return StatusCode(500, "Failed to add gallery image.");
        }
    }

    [Authorize(Roles = "Admin")]
    [HttpPatch("{id:guid}")]
    public async Task<ActionResult<GalleryImageResponseDTO>> UpdateImage(Guid projectId, Guid id, [FromBody] GalleryUpdateDTO request)
    {
        try
        {
            var result = await _gallery.UpdateAsync(projectId, id, request);
            return this.ToResponse(result, $"> Gallery image {id} is updated");
        }
        catch (Exception ex)
        {
            Console.WriteLine($"❌ Failed to update gallery image: {ex.Message}");
            return StatusCode(500, "Failed to update gallery image.");
        }
    }

    [Authorize(Roles = "Admin")]
    [HttpDelete("{id:guid}")]
    public async Task<ActionResult<GalleryImageResponseDTO>> DeleteImage(Guid projectId, Guid id)
    {
        try
        {
            var result = await _gallery.DeleteAsync(projectId, id);
            return this.ToResponse(result, $"> Gallery image {id} is deleted");
        }
        catch (Exception ex)
        {
            Console.WriteLine($"❌ Failed to delete gallery image: {ex.Message}");
            return StatusCode(500, "Failed to delete gallery image.");
        }
    }
}
