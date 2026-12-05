using Microsoft.EntityFrameworkCore;

public class SectionService
{
    private readonly AppDbContext _db;

    public SectionService(AppDbContext db)
    {
        this._db = db;
    }

    public async Task<List<SectionResponseDTO>> GetAllAsync()
    {
        var sections = await _db.PageSections
            .AsNoTracking()
            .ToListAsync();

        return sections.Select(SectionResponseDTO.From).ToList();
    }

    public async Task<ServiceResult<SectionResponseDTO>> GetAsync(string key)
    {
        var section = await _db.PageSections
            .AsNoTracking()
            .FirstOrDefaultAsync(s => s.Key == key);

        return section == null
            ? ServiceResult<SectionResponseDTO>.NotFound("Section not found.")
            : ServiceResult<SectionResponseDTO>.Ok(SectionResponseDTO.From(section));
    }

    public async Task<ServiceResult<SectionResponseDTO>> UpdateAsync(string key, string content)
    {
        var section = await _db.PageSections.FindAsync(key);
        if (section == null)
            return ServiceResult<SectionResponseDTO>.NotFound("Section not found.");

        section.Content = content.Trim();
        section.UpdatedAt = DateTime.UtcNow;
        await _db.SaveChangesAsync();

        return ServiceResult<SectionResponseDTO>.Ok(SectionResponseDTO.From(section));
    }
}
