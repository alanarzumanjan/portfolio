using System.Text.Json.Serialization;

namespace Models;

public class Project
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
    [JsonIgnore]
    public List<Review> Reviews { get; set; } = new();
}
