using System.Text.Json.Serialization;

namespace Models;

public class Reaction
{
    public Guid Id { get; set; }
    public Guid ReviewId { get; set; }
    public string? Emoji { get; set; }
    public int Count { get; set; } = 0;
    public DateTime CreatedAt { get; set; }
    [JsonIgnore]
    public Review? Review { get; set; }
}
