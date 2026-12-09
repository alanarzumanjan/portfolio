using System.ComponentModel.DataAnnotations;
using Models;

public class ProjectDTO
{
    public string? Title { get; set; }
    public string? Description { get; set; }
    public string? Languages { get; set; }
    public string? Category { get; set; }
    public string? Technologies { get; set; }

    [SafeUrl(AllowImagePath = true)]
    public string? ImageUrl { get; set; }

    [SafeUrl]
    public string? GithubUrl { get; set; }

    [SafeUrl]
    public string? LiveUrl { get; set; }

    [MaxLength(Project.MaxCaseStudyLength)]
    public string? CaseStudy { get; set; }

    [Range(0, 10000)]
    public int? SortOrder { get; set; }
}
