using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace Controllers;

[ApiController]
[Route("[controller]")]
[Produces("application/json")]
public class ProjectsController : ControllerBase
{
    private readonly ProjectService _projects;
    private readonly ImageService _images;
    public ProjectsController(ProjectService projects, ImageService images)
    {
        this._projects = projects;
        this._images = images;
    }

    [Authorize(Roles = "Admin")]
    [HttpPost]
    public async Task<ActionResult<ProjectResponseDTO>> AddProject([FromBody] ProjectDTO request)
    {
        try
        {
            var result = await _projects.CreateAsync(request);
            return this.ToResponse(result, $"> Project {result.Data?.Title} is added");
        }
        catch (Exception ex)
        {
            Console.WriteLine($"❌ Failed to create project: {ex.Message}");
            return StatusCode(500, "Failed to create project.");
        }
    }

    [Authorize(Roles = "Admin")]
    [HttpPatch("{id}")]
    public async Task<ActionResult<ProjectResponseDTO>> PatchProject(Guid id, [FromBody] ProjectDTO request)
    {
        try
        {
            var result = await _projects.UpdateAsync(id, request);
            return this.ToResponse(result, $"> Project {result.Data?.Title} is edited");
        }
        catch (Exception ex)
        {
            Console.WriteLine($"❌ Failed to edit project: {ex.Message}");
            return StatusCode(500, "Failed to edit project.");
        }
    }

    [HttpGet]
    public async Task<ActionResult<List<ProjectResponseDTO>>> GetProjects()
    {
        try
        {
            var projects = await _projects.GetAllAsync();
            return this.ToResponse(ServiceResult<List<ProjectResponseDTO>>.Ok(projects), "> Projects list is showed");
        }
        catch (Exception ex)
        {
            Console.WriteLine($"❌ Error with including project list: {ex.Message}");
            return StatusCode(500, "Error with including project list.");
        }
    }

    [HttpGet("{id}")]
    public async Task<ActionResult<ProjectResponseDTO>> GetProjectById(Guid id)
    {
        try
        {
            var result = await _projects.GetByIdAsync(id);
            return this.ToResponse(result, $"> Project {result.Data?.Title} is showed");
        }
        catch (Exception ex)
        {
            Console.WriteLine($"❌ Error with including project: {ex.Message}");
            return StatusCode(500, "Error with including project.");
        }
    }

    [HttpGet("{id}/readme")]
    public async Task<ActionResult> GetReadme(Guid id)
    {
        try
        {
            var result = await _projects.GetReadmeAsync(id);
            if (result.Status != ResultStatus.Ok)
                return this.ToResponse(result, "");

            var message = $"Readme for id:{id} showed";
            Console.WriteLine(message);
            return Ok(new { message, content = result.Data });
        }
        catch (Exception ex)
        {
            Console.WriteLine($"❌ Failed to show readme: {ex.Message}");
            return StatusCode(500, "Failed to show readme.");
        }
    }

    [Authorize(Roles = "Admin")]
    [HttpDelete("{id}")]
    public async Task<ActionResult<ProjectResponseDTO>> DeleteProject(Guid id)
    {
        try
        {
            var result = await _projects.DeleteAsync(id);
            return this.ToResponse(result, $"> Project {result.Data?.Title} is deleted");
        }
        catch (Exception ex)
        {
            Console.WriteLine($"❌ Failed to delete project: {ex.Message}");
            return StatusCode(500, "Failed to delete project.");
        }
    }

    [Authorize(Roles = "Admin")]
    [HttpPost("image")]
    [Consumes("multipart/form-data")]
    [RequestSizeLimit(ImageService.MaxImageSize + 1024 * 1024)]
    public async Task<ActionResult> UploadImage(IFormFile file)
    {
        try
        {
            var (image, error) = await _images.SaveAsync(file);
            if (image == null)
                return BadRequest(error);

            var imageUrl = ImageService.ToUrl(image.Id);
            var message = $"> Image {imageUrl} is uploaded ({image.Size / 1024} KB)";
            Console.WriteLine(message);
            return Ok(new { message, data = new { imageUrl } });
        }
        catch (Exception ex)
        {
            Console.WriteLine($"❌ Failed to upload image: {ex.Message}");
            return StatusCode(500, "Failed to upload image.");
        }
    }
}
