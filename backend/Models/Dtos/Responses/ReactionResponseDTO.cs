using Models;

public class ReactionResponseDTO
{
    public Guid Id { get; set; }
    public Guid ReviewId { get; set; }
    public string? Emoji { get; set; }
    public int Count { get; set; }
    public DateTime CreatedAt { get; set; }
    public bool ReactedByMe { get; set; }

    public static ReactionResponseDTO From(Reaction reaction, bool reactedByMe = false) => new()
    {
        Id = reaction.Id,
        ReviewId = reaction.ReviewId,
        Emoji = reaction.Emoji,
        Count = reaction.Count,
        CreatedAt = reaction.CreatedAt,
        ReactedByMe = reactedByMe
    };
}
