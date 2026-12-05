using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.AspNetCore.RateLimiting;

namespace Controllers;

[ApiController]
[Route("[controller]")]
[Produces("application/json")]
public class ReviewsController : ControllerBase
{
    private readonly ReviewService _reviews;
    private readonly SpamGuard _spam;
    public ReviewsController(ReviewService reviews, SpamGuard spam)
    {
        this._reviews = reviews;
        this._spam = spam;
    }

    [HttpPost("{project_id}")]
    [EnableRateLimiting(RateLimits.Reviews)]
    public async Task<ActionResult<ReviewResponseDTO>> AddReview(Guid project_id, [FromBody] ReviewDTO review)
    {
        try
        {
            var spam = await _spam.CheckAsync(review.Website, review.CaptchaToken, HttpContext);
            if (spam == SpamCheck.CaptchaFailed)
                return BadRequest("Captcha check failed. Try again.");

            if (spam == SpamCheck.Bot)
                return Ok(new { message = "Review is added" });

            var result = await _reviews.AddAsync(project_id, review);
            return this.ToResponse(result, $"> Review '{result.Data?.Comment}' on project {project_id} is added");
        }
        catch (Exception ex)
        {
            Console.WriteLine($"❌ Failed to create review: {ex.Message}");
            return StatusCode(500, "Failed to create review.");
        }
    }

    [HttpGet]
    public async Task<ActionResult<List<ReviewResponseDTO>>> GetReviews()
    {
        try
        {
            var reviews = await _reviews.GetAllAsync(VoterKey.FromRequest(HttpContext));
            return this.ToResponse(ServiceResult<List<ReviewResponseDTO>>.Ok(reviews), "> Reviews list is showed");
        }
        catch (Exception ex)
        {
            Console.WriteLine($"❌ Failed to include review list: {ex.Message}");
            return StatusCode(500, "Failed to include review list.");
        }
    }

    [Authorize(Roles = "Admin")]
    [HttpPatch("{id}")]
    public async Task<ActionResult<ReviewResponseDTO>> EditReview(Guid id, [FromBody] ReviewDTO request)
    {
        try
        {
            var result = await _reviews.UpdateAsync(id, request);
            return this.ToResponse(result, $"> Review {id} is edited");
        }
        catch (Exception ex)
        {
            Console.WriteLine($"❌ Failed to edit review: {ex.Message}");
            return StatusCode(500, "Failed to edit review.");
        }
    }

    [HttpGet("{id}")]
    public async Task<ActionResult<ReviewResponseDTO>> GetReviewById(Guid id)
    {
        try
        {
            var result = await _reviews.GetByIdAsync(id, VoterKey.FromRequest(HttpContext));
            return this.ToResponse(result, $"> Review {id} is showed");
        }
        catch (Exception ex)
        {
            Console.WriteLine($"❌ Failed to get review: {ex.Message}");
            return StatusCode(500, "Failed to get review.");
        }
    }

    [HttpGet("project/{projectId}")]
    public async Task<ActionResult<List<ReviewResponseDTO>>> GetReviewsByProjectId(Guid projectId)
    {
        try
        {
            var reviews = await _reviews.GetByProjectAsync(projectId, VoterKey.FromRequest(HttpContext));

            Console.WriteLine($"> Reviews for project {projectId} are returned");
            return Ok(reviews);
        }
        catch (Exception ex)
        {
            Console.WriteLine($"❌ Failed to get project reviews: {ex.Message}");
            return StatusCode(500, "Failed to get project reviews.");
        }
    }

    [Authorize(Roles = "Admin")]
    [HttpDelete("{id}")]
    public async Task<ActionResult<ReviewResponseDTO>> DeleteReviewById(Guid id)
    {
        try
        {
            var result = await _reviews.DeleteAsync(id);
            return this.ToResponse(result, $"> Review {id} is deleted");
        }
        catch (Exception ex)
        {
            Console.WriteLine($"❌ Failed to delete review: {ex.Message}");
            return StatusCode(500, "Failed to delete review.");
        }
    }
}
