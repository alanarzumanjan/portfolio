using System.Text.Json.Serialization;

namespace Models;

public class ProjectGalleryImage
{
    public const int MaxCaptionLength = 200;

    public Guid Id { get; set; }
    public Guid ProjectId { get; set; }
    [JsonIgnore]
    public Project? Project { get; set; }
    public Guid ImageId { get; set; }
    public string Caption { get; set; } = "";
    public int SortOrder { get; set; }
    public bool IsArchitecture { get; set; }
    public DateTime CreatedAt { get; set; }
}
