using System.Text.Json.Serialization;

namespace Models;

public class ReactionVote
{
    public Guid Id { get; set; }
    public Guid ReviewId { get; set; }
    public string Emoji { get; set; } = "";
    public string VoterHash { get; set; } = "";
    public DateTime CreatedAt { get; set; }
    [JsonIgnore]
    public Review? Review { get; set; }
}
