using Microsoft.EntityFrameworkCore;
using Models;

public class GalleryService
{
    private readonly AppDbContext _db;
    private readonly ImageService _images;

    public GalleryService(AppDbContext db, ImageService images)
    {
        this._db = db;
        this._images = images;
    }

    public async Task<ServiceResult<List<GalleryImageResponseDTO>>> GetAsync(Guid projectId)
    {
        if (!await _db.Projects.AnyAsync(p => p.Id == projectId))
            return ServiceResult<List<GalleryImageResponseDTO>>.NotFound("Project not found.");

        var images = await _db.ProjectGalleryImages
            .AsNoTracking()
            .Where(g => g.ProjectId == projectId)
            .OrderBy(g => g.SortOrder)
            .ThenBy(g => g.CreatedAt)
            .ToListAsync();

        return ServiceResult<List<GalleryImageResponseDTO>>.Ok(images.Select(GalleryImageResponseDTO.From).ToList());
    }

    public async Task<ServiceResult<GalleryImageResponseDTO>> AddAsync(Guid projectId, GalleryUploadDTO request)
    {
        if (!await _db.Projects.AnyAsync(p => p.Id == projectId))
            return ServiceResult<GalleryImageResponseDTO>.NotFound("Project not found.");

        if (request.File == null)
            return ServiceResult<GalleryImageResponseDTO>.BadRequest("Image file is required.");

        var (image, error) = await _images.SaveAsync(request.File);
        if (image == null)
            return ServiceResult<GalleryImageResponseDTO>.BadRequest(error ?? "Invalid image.");

        if (request.IsArchitecture)
            await ClearArchitectureAsync(projectId);

        var sortOrder = (await _db.ProjectGalleryImages
            .Where(g => g.ProjectId == projectId)
            .MaxAsync(g => (int?)g.SortOrder) ?? 0) + 1;

        var entry = new ProjectGalleryImage
        {
            Id = Guid.NewGuid(),
            ProjectId = projectId,
            ImageId = image.Id,
            Caption = request.Caption?.Trim() ?? "",
            SortOrder = sortOrder,
            IsArchitecture = request.IsArchitecture,
            CreatedAt = DateTime.UtcNow
        };

        _db.ProjectGalleryImages.Add(entry);
        await _db.SaveChangesAsync();
        return ServiceResult<GalleryImageResponseDTO>.Ok(GalleryImageResponseDTO.From(entry));
    }

    public async Task<ServiceResult<GalleryImageResponseDTO>> UpdateAsync(Guid projectId, Guid id, GalleryUpdateDTO request)
    {
        var entry = await _db.ProjectGalleryImages.FirstOrDefaultAsync(g => g.Id == id && g.ProjectId == projectId);
        if (entry == null)
            return ServiceResult<GalleryImageResponseDTO>.NotFound("Image not found.");

        if (request.Caption != null) entry.Caption = request.Caption.Trim();
        if (request.SortOrder != null) entry.SortOrder = request.SortOrder.Value;
        if (request.IsArchitecture == true && !entry.IsArchitecture)
            await ClearArchitectureAsync(projectId);
        if (request.IsArchitecture != null) entry.IsArchitecture = request.IsArchitecture.Value;

        await _db.SaveChangesAsync();
        return ServiceResult<GalleryImageResponseDTO>.Ok(GalleryImageResponseDTO.From(entry));
    }

    public async Task<ServiceResult<GalleryImageResponseDTO>> DeleteAsync(Guid projectId, Guid id)
    {
        var entry = await _db.ProjectGalleryImages.FirstOrDefaultAsync(g => g.Id == id && g.ProjectId == projectId);
        if (entry == null)
            return ServiceResult<GalleryImageResponseDTO>.NotFound("Image not found.");

        _db.ProjectGalleryImages.Remove(entry);
        await _db.SaveChangesAsync();
        await _images.DeleteIfUnusedAsync(ImageService.ToUrl(entry.ImageId));

        return ServiceResult<GalleryImageResponseDTO>.Ok(GalleryImageResponseDTO.From(entry));
    }

    private async Task ClearArchitectureAsync(Guid projectId)
    {
        await _db.ProjectGalleryImages
            .Where(g => g.ProjectId == projectId && g.IsArchitecture)
            .ExecuteUpdateAsync(s => s.SetProperty(g => g.IsArchitecture, false));
    }
}
