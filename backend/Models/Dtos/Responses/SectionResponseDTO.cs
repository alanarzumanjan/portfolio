using Models;

public class SectionResponseDTO
{
    public string Key { get; set; } = "";
    public string Content { get; set; } = "";
    public DateTime UpdatedAt { get; set; }

    public static SectionResponseDTO From(PageSection section) => new()
    {
        Key = section.Key,
        Content = section.Content,
        UpdatedAt = section.UpdatedAt
    };
}
