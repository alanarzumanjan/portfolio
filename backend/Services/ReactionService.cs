using Microsoft.EntityFrameworkCore;
using Models;

public record ReactionChange(ReactionResponseDTO State, bool Changed);

public class ReactionService
{
    public static readonly HashSet<string> AllowedEmojis = new() { "👍", "❤️", "😂", "🔥" };

    private readonly AppDbContext _db;

    public ReactionService(AppDbContext db)
    {
        this._db = db;
    }

    public async Task<ServiceResult<ReactionChange>> AddAsync(Guid reviewId, string? emoji, string voter)
    {
        if (string.IsNullOrWhiteSpace(emoji) || !AllowedEmojis.Contains(emoji))
            return ServiceResult<ReactionChange>.BadRequest("Invalid emoji");

        var reviewExists = await _db.Reviews.AnyAsync(r => r.Id == reviewId);
        if (!reviewExists)
            return ServiceResult<ReactionChange>.NotFound($"Review with id {reviewId} not found");

        var alreadyVoted = await _db.ReactionVotes
            .AnyAsync(v => v.ReviewId == reviewId && v.Emoji == emoji && v.VoterHash == voter);

        if (alreadyVoted)
            return ServiceResult<ReactionChange>.Ok(new ReactionChange(await GetStateAsync(reviewId, emoji, true), false));

        try
        {
            using var transaction = await _db.Database.BeginTransactionAsync();

            _db.ReactionVotes.Add(new ReactionVote
            {
                Id = Guid.NewGuid(),
                ReviewId = reviewId,
                Emoji = emoji,
                VoterHash = voter,
                CreatedAt = DateTime.UtcNow
            });
            await _db.SaveChangesAsync();

            var updated = await _db.Reactions
                .Where(r => r.ReviewId == reviewId && r.Emoji == emoji)
                .ExecuteUpdateAsync(s => s.SetProperty(r => r.Count, r => r.Count + 1));

            if (updated == 0)
            {
                _db.Reactions.Add(new Reaction
                {
                    Id = Guid.NewGuid(),
                    ReviewId = reviewId,
                    Emoji = emoji,
                    Count = 1,
                    CreatedAt = DateTime.UtcNow
                });
                await _db.SaveChangesAsync();
            }

            await transaction.CommitAsync();
        }
        catch (DbUpdateException)
        {
            return ServiceResult<ReactionChange>.Conflict("Reaction is being updated, try again.");
        }

        return ServiceResult<ReactionChange>.Ok(new ReactionChange(await GetStateAsync(reviewId, emoji, true), true));
    }

    public async Task<ServiceResult<ReactionChange>> RemoveAsync(Guid reviewId, string? emoji, string voter)
    {
        if (string.IsNullOrWhiteSpace(emoji) || !AllowedEmojis.Contains(emoji))
            return ServiceResult<ReactionChange>.BadRequest("Invalid emoji");

        using var transaction = await _db.Database.BeginTransactionAsync();

        var removedVotes = await _db.ReactionVotes
            .Where(v => v.ReviewId == reviewId && v.Emoji == emoji && v.VoterHash == voter)
            .ExecuteDeleteAsync();

        if (removedVotes > 0)
        {
            await _db.Reactions
                .Where(r => r.ReviewId == reviewId && r.Emoji == emoji)
                .ExecuteUpdateAsync(s => s.SetProperty(r => r.Count, r => r.Count - 1));

            await _db.Reactions
                .Where(r => r.ReviewId == reviewId && r.Emoji == emoji && r.Count <= 0)
                .ExecuteDeleteAsync();
        }

        await transaction.CommitAsync();

        return ServiceResult<ReactionChange>.Ok(new ReactionChange(await GetStateAsync(reviewId, emoji, false), removedVotes > 0));
    }

    public async Task<List<ReactionResponseDTO>> GetAllAsync()
    {
        var reactions = await _db.Reactions
            .AsNoTracking()
            .ToListAsync();

        return reactions.Select(r => ReactionResponseDTO.From(r)).ToList();
    }

    public async Task<ServiceResult<ReactionResponseDTO>> GetByIdAsync(Guid id)
    {
        var reaction = await _db.Reactions.FindAsync(id);
        return reaction == null
            ? ServiceResult<ReactionResponseDTO>.NotFound("Reaction not found.")
            : ServiceResult<ReactionResponseDTO>.Ok(ReactionResponseDTO.From(reaction));
    }

    public async Task<ServiceResult<ReactionResponseDTO>> DeleteAsync(Guid id)
    {
        var reaction = await _db.Reactions.FindAsync(id);
        if (reaction == null)
            return ServiceResult<ReactionResponseDTO>.NotFound("Reaction not found.");

        using var transaction = await _db.Database.BeginTransactionAsync();
        await _db.ReactionVotes
            .Where(v => v.ReviewId == reaction.ReviewId && v.Emoji == reaction.Emoji)
            .ExecuteDeleteAsync();
        _db.Reactions.Remove(reaction);
        await _db.SaveChangesAsync();
        await transaction.CommitAsync();

        return ServiceResult<ReactionResponseDTO>.Ok(ReactionResponseDTO.From(reaction));
    }

    private async Task<ReactionResponseDTO> GetStateAsync(Guid reviewId, string emoji, bool reactedByMe)
    {
        var reaction = await _db.Reactions
            .AsNoTracking()
            .FirstOrDefaultAsync(r => r.ReviewId == reviewId && r.Emoji == emoji);

        return new ReactionResponseDTO
        {
            Id = reaction?.Id ?? Guid.Empty,
            ReviewId = reviewId,
            Emoji = emoji,
            Count = reaction?.Count ?? 0,
            CreatedAt = reaction?.CreatedAt ?? DateTime.UtcNow,
            ReactedByMe = reactedByMe
        };
    }
}
