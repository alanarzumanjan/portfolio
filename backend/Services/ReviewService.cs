using Microsoft.EntityFrameworkCore;
using Models;

public class ReviewService
{
    public const int MaxUsernameLength = 50;
    public const int MaxCommentLength = 2000;

    private readonly AppDbContext _db;

    public ReviewService(AppDbContext db)
    {
        this._db = db;
    }

    public async Task<ServiceResult<ReviewResponseDTO>> AddAsync(Guid projectId, ReviewDTO request)
    {
        var username = request.Username?.Trim();
        var comment = request.Comment?.Trim();

        if (string.IsNullOrEmpty(username) || username.Length > MaxUsernameLength)
            return ServiceResult<ReviewResponseDTO>.BadRequest($"Username is required (max {MaxUsernameLength} characters).");

        if (string.IsNullOrEmpty(comment) || comment.Length > MaxCommentLength)
            return ServiceResult<ReviewResponseDTO>.BadRequest($"Comment is required (max {MaxCommentLength} characters).");

        var projectExists = await _db.Projects.AnyAsync(p => p.Id == projectId);
        if (!projectExists)
            return ServiceResult<ReviewResponseDTO>.NotFound("Project not found.");

        var review = new Review
        {
            Id = Guid.NewGuid(),
            ProjectId = projectId,
            Username = username,
            Comment = comment,
            CreatedAt = DateTime.UtcNow
        };

        _db.Reviews.Add(review);
        await _db.SaveChangesAsync();
        return ServiceResult<ReviewResponseDTO>.Ok(ReviewResponseDTO.From(review));
    }

    public async Task<List<ReviewResponseDTO>> GetAllAsync(string voter)
    {
        var reviews = await _db.Reviews
            .AsNoTracking()
            .Include(r => r.Reactions)
            .ToListAsync();

        var myVotes = await GetVotesAsync(voter, reviews.Select(r => r.Id));
        return reviews.Select(r => ReviewResponseDTO.From(r, myVotes)).ToList();
    }

    public async Task<ServiceResult<ReviewResponseDTO>> GetByIdAsync(Guid id, string voter)
    {
        var review = await _db.Reviews
            .AsNoTracking()
            .Include(r => r.Reactions)
            .FirstOrDefaultAsync(r => r.Id == id);

        if (review == null)
            return ServiceResult<ReviewResponseDTO>.NotFound("Review not found.");

        var myVotes = await GetVotesAsync(voter, new[] { review.Id });
        return ServiceResult<ReviewResponseDTO>.Ok(ReviewResponseDTO.From(review, myVotes));
    }

    public async Task<List<ReviewResponseDTO>> GetByProjectAsync(Guid projectId, string voter)
    {
        var reviews = await _db.Reviews
            .AsNoTracking()
            .Where(r => r.ProjectId == projectId)
            .Include(r => r.Reactions)
            .OrderBy(r => r.CreatedAt)
            .ToListAsync();

        var myVotes = await GetVotesAsync(voter, reviews.Select(r => r.Id));
        return reviews.Select(r => ReviewResponseDTO.From(r, myVotes)).ToList();
    }

    public async Task<ServiceResult<ReviewResponseDTO>> UpdateAsync(Guid id, ReviewDTO request)
    {
        var review = await _db.Reviews.FindAsync(id);
        if (review == null)
            return ServiceResult<ReviewResponseDTO>.NotFound("Review not found.");

        if (request.Username != null) review.Username = request.Username.Trim();
        if (request.Comment != null) review.Comment = request.Comment.Trim();

        await _db.SaveChangesAsync();
        return ServiceResult<ReviewResponseDTO>.Ok(ReviewResponseDTO.From(review));
    }

    public async Task<ServiceResult<ReviewResponseDTO>> DeleteAsync(Guid id)
    {
        var review = await _db.Reviews.FindAsync(id);
        if (review == null)
            return ServiceResult<ReviewResponseDTO>.NotFound("Review not found.");

        _db.Reviews.Remove(review);
        await _db.SaveChangesAsync();
        return ServiceResult<ReviewResponseDTO>.Ok(ReviewResponseDTO.From(review));
    }

    private async Task<HashSet<(Guid, string)>> GetVotesAsync(string voter, IEnumerable<Guid> reviewIds)
    {
        var ids = reviewIds.ToList();

        var votes = await _db.ReactionVotes
            .AsNoTracking()
            .Where(v => v.VoterHash == voter && ids.Contains(v.ReviewId))
            .Select(v => new { v.ReviewId, v.Emoji })
            .ToListAsync();

        return votes.Select(v => (v.ReviewId, v.Emoji)).ToHashSet();
    }
}
