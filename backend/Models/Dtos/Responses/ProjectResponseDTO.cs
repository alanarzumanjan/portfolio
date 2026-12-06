using Models;

public class ProjectResponseDTO
{
    public Guid Id { get; set; }
    public string? Title { get; set; }
    public string? Description { get; set; }
    public string? Languages { get; set; }
    public string? Category { get; set; }
    public string? Technologies { get; set; }
    public string? ImageUrl { get; set; }
    public string? GithubUrl { get; set; }
    public string? LiveUrl { get; set; }
    public string? CaseStudy { get; set; }
    public int SortOrder { get; set; }

    public static ProjectResponseDTO From(Project project) => new()
    {
        Id = project.Id,
        Title = project.Title,
        Description = project.Description,
        Languages = project.Languages,
        Category = project.Category,
        Technologies = project.Technologies,
        ImageUrl = project.ImageUrl,
        GithubUrl = project.GithubUrl,
        LiveUrl = project.LiveUrl,
        CaseStudy = project.CaseStudy,
        SortOrder = project.SortOrder
    };
}
