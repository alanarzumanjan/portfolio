using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace Controllers;

[ApiController]
[Route("[controller]")]
[Produces("application/json")]
public class ReactionsController : ControllerBase
{
    private readonly ReactionService _reactions;
    public ReactionsController(ReactionService reactions)
    {
        this._reactions = reactions;
    }

    [HttpPost("{review_id}")]
    public async Task<ActionResult<ReactionResponseDTO>> AddReaction(Guid review_id, [FromBody] ReactionDTO request)
    {
        try
        {
            var result = await _reactions.AddAsync(review_id, request.Emoji, VoterKey.FromRequest(HttpContext));
            if (result.Status != ResultStatus.Ok)
                return this.ToResponse(result, "");

            var message = result.Data!.Changed
                ? $"Reaction {request.Emoji} is added on review {review_id}."
                : $"Reaction {request.Emoji} is already added";
            return this.ToResponse(ServiceResult<ReactionResponseDTO>.Ok(result.Data.State), message);
        }
        catch (Exception ex)
        {
            Console.WriteLine($"❌ Failed to add reaction: {ex.Message}");
            return StatusCode(500, "Failed to add reaction.");
        }
    }

    [HttpDelete("review/{reviewId}")]
    public async Task<ActionResult<ReactionResponseDTO>> RemoveReaction(Guid reviewId, [FromQuery] string emoji)
    {
        try
        {
            var result = await _reactions.RemoveAsync(reviewId, emoji, VoterKey.FromRequest(HttpContext));
            if (result.Status != ResultStatus.Ok)
                return this.ToResponse(result, "");

            var message = result.Data!.Changed
                ? $"Reaction {emoji} removed from review {reviewId}."
                : $"Reaction {emoji} was not added on review {reviewId}.";
            return this.ToResponse(ServiceResult<ReactionResponseDTO>.Ok(result.Data.State), message);
        }
        catch (Exception ex)
        {
            Console.WriteLine($"❌ Failed to remove reaction: {ex.Message}");
            return StatusCode(500, "Failed to remove reaction.");
        }
    }

    [HttpGet]
    public async Task<ActionResult<List<ReactionResponseDTO>>> GetReactions()
    {
        try
        {
            var reactions = await _reactions.GetAllAsync();
            return this.ToResponse(ServiceResult<List<ReactionResponseDTO>>.Ok(reactions), "Reaction list is showed");
        }
        catch (Exception ex)
        {
            Console.WriteLine($"❌ Failed to show reaction list: {ex.Message}");
            return StatusCode(500, "Failed to show reaction list.");
        }
    }

    [HttpGet("{id}")]
    public async Task<ActionResult<ReactionResponseDTO>> GetReactionById(Guid id)
    {
        try
        {
            var result = await _reactions.GetByIdAsync(id);
            return this.ToResponse(result, $"Reaction {id} is showed");
        }
        catch (Exception ex)
        {
            Console.WriteLine($"❌ Failed to show reaction: {ex.Message}");
            return StatusCode(500, "Failed to show reaction.");
        }
    }

    [Authorize(Roles = "Admin")]
    [HttpDelete("{id}")]
    public async Task<ActionResult<ReactionResponseDTO>> DeleteReaction(Guid id)
    {
        try
        {
            var result = await _reactions.DeleteAsync(id);
            return this.ToResponse(result, $"Reaction {id} is deleted");
        }
        catch (Exception ex)
        {
            Console.WriteLine($"❌ Failed to delete reaction: {ex.Message}");
            return StatusCode(500, "Failed to delete reaction.");
        }
    }
}
