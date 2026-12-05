using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace Controllers;

[ApiController]
[Route("[controller]")]
[Produces("application/json")]
public class SectionsController : ControllerBase
{
    private readonly SectionService _sections;
    public SectionsController(SectionService sections)
    {
        this._sections = sections;
    }

    [HttpGet]
    public async Task<ActionResult<List<SectionResponseDTO>>> GetSections()
    {
        try
        {
            var sections = await _sections.GetAllAsync();
            return this.ToResponse(ServiceResult<List<SectionResponseDTO>>.Ok(sections), "> Page sections are showed");
        }
        catch (Exception ex)
        {
            Console.WriteLine($"❌ Failed to show page sections: {ex.Message}");
            return StatusCode(500, "Failed to show page sections.");
        }
    }

    [HttpGet("{key}")]
    public async Task<ActionResult<SectionResponseDTO>> GetSection(string key)
    {
        try
        {
            var result = await _sections.GetAsync(key);
            return this.ToResponse(result, $"> Section {key} is showed");
        }
        catch (Exception ex)
        {
            Console.WriteLine($"❌ Failed to show section: {ex.Message}");
            return StatusCode(500, "Failed to show section.");
        }
    }

    [Authorize(Roles = "Admin")]
    [HttpPut("{key}")]
    public async Task<ActionResult<SectionResponseDTO>> UpdateSection(string key, [FromBody] SectionDTO request)
    {
        try
        {
            var result = await _sections.UpdateAsync(key, request.Content!);
            return this.ToResponse(result, $"> Section {key} is edited");
        }
        catch (Exception ex)
        {
            Console.WriteLine($"❌ Failed to edit section: {ex.Message}");
            return StatusCode(500, "Failed to edit section.");
        }
    }
}
