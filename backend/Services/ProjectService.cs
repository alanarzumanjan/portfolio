using Microsoft.EntityFrameworkCore;
using Models;

public class ProjectService
{
    private readonly AppDbContext _db;
    private readonly ImageService _images;

    public ProjectService(AppDbContext db, ImageService images)
    {
        this._db = db;
        this._images = images;
    }

    public async Task<List<ProjectResponseDTO>> GetAllAsync()
    {
        var projects = await _db.Projects
            .AsNoTracking()
            .OrderBy(p => p.SortOrder)
            .ThenBy(p => p.Title)
            .ToListAsync();

        return projects.Select(ProjectResponseDTO.From).ToList();
    }

    public async Task<ServiceResult<ProjectResponseDTO>> GetByIdAsync(Guid id)
    {
        var project = await _db.Projects
            .AsNoTracking()
            .FirstOrDefaultAsync(p => p.Id == id);

        return project == null
            ? ServiceResult<ProjectResponseDTO>.NotFound("Project not found.")
            : ServiceResult<ProjectResponseDTO>.Ok(ProjectResponseDTO.From(project));
    }

    public async Task<ServiceResult<ProjectResponseDTO>> CreateAsync(ProjectDTO request)
    {
        if (string.IsNullOrWhiteSpace(request.Title))
            return ServiceResult<ProjectResponseDTO>.BadRequest("Title is required.");

        var sortOrder = request.SortOrder
            ?? (await _db.Projects.MaxAsync(p => (int?)p.SortOrder) ?? 0) + 1;

        var project = new Project
        {
            Id = Guid.NewGuid(),
            Title = request.Title,
            Description = request.Description,
            Languages = request.Languages,
            Category = request.Category,
            Technologies = request.Technologies,
            ImageUrl = request.ImageUrl,
            GithubUrl = request.GithubUrl,
            LiveUrl = request.LiveUrl,
            CaseStudy = request.CaseStudy?.Trim(),
            SortOrder = sortOrder
        };

        _db.Projects.Add(project);
        await _db.SaveChangesAsync();
        return ServiceResult<ProjectResponseDTO>.Ok(ProjectResponseDTO.From(project));
    }

    public async Task<ServiceResult<ProjectResponseDTO>> UpdateAsync(Guid id, ProjectDTO request)
    {
        var project = await _db.Projects.FindAsync(id);
        if (project == null)
            return ServiceResult<ProjectResponseDTO>.NotFound("Project not found.");

        var oldImageUrl = project.ImageUrl;

        if (request.Title != null) project.Title = request.Title;
        if (request.Description != null) project.Description = request.Description;
        if (request.Languages != null) project.Languages = request.Languages;
        if (request.Category != null) project.Category = request.Category;
        if (request.Technologies != null) project.Technologies = request.Technologies;
        if (request.GithubUrl != null) project.GithubUrl = request.GithubUrl;
        if (request.LiveUrl != null) project.LiveUrl = request.LiveUrl;
        if (request.ImageUrl != null) project.ImageUrl = request.ImageUrl;
        if (request.CaseStudy != null) project.CaseStudy = request.CaseStudy.Trim();
        if (request.SortOrder != null) project.SortOrder = request.SortOrder.Value;

        await _db.SaveChangesAsync();

        if (oldImageUrl != project.ImageUrl)
            await _images.DeleteIfUnusedAsync(oldImageUrl);

        return ServiceResult<ProjectResponseDTO>.Ok(ProjectResponseDTO.From(project));
    }

    public async Task<ServiceResult<ProjectResponseDTO>> DeleteAsync(Guid id)
    {
        var project = await _db.Projects.FindAsync(id);
        if (project == null)
            return ServiceResult<ProjectResponseDTO>.NotFound("Project not found.");

        var galleryImageIds = await _db.ProjectGalleryImages
            .Where(g => g.ProjectId == id)
            .Select(g => g.ImageId)
            .ToListAsync();

        _db.Projects.Remove(project);
        await _db.SaveChangesAsync();
        await _images.DeleteIfUnusedAsync(project.ImageUrl);
        foreach (var imageId in galleryImageIds)
            await _images.DeleteIfUnusedAsync(ImageService.ToUrl(imageId));

        return ServiceResult<ProjectResponseDTO>.Ok(ProjectResponseDTO.From(project));
    }
}
