using Models;

public class ReviewResponseDTO
{
    public Guid Id { get; set; }
    public Guid ProjectId { get; set; }
    public string? Username { get; set; }
    public string? Comment { get; set; }
    public DateTime CreatedAt { get; set; }
    public List<ReactionResponseDTO> Reactions { get; set; } = new();

    public static ReviewResponseDTO From(Review review, ISet<(Guid, string)>? myVotes = null) => new()
    {
        Id = review.Id,
        ProjectId = review.ProjectId,
        Username = review.Username,
        Comment = review.Comment,
        CreatedAt = review.CreatedAt,
        Reactions = review.Reactions?
            .Select(r => ReactionResponseDTO.From(r, r.Emoji != null && myVotes != null && myVotes.Contains((review.Id, r.Emoji))))
            .ToList() ?? new List<ReactionResponseDTO>()
    };
}
