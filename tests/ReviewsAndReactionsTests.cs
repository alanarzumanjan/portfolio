using System.Net;
using System.Net.Http.Json;
using System.Text.Json;

public class ReviewsAndReactionsTests : IClassFixture<PortfolioFactory>
{
    private readonly PortfolioFactory _factory;

    public ReviewsAndReactionsTests(PortfolioFactory factory)
    {
        _factory = factory;
    }

    private async Task<(string ProjectId, string ReviewId)> CreateReview()
    {
        var admin = await _factory.AdminClient();
        var project = await admin.PostAsJsonAsync("/projects", new { title = "Reviewed" });
        var projectId = (await project.Json()).Data().GetProperty("id").GetString()!;

        var review = await _factory.Client().PostAsJsonAsync($"/reviews/{projectId}", new { username = "Egor", comment = "Nice" });
        var reviewId = (await review.Json()).Data().GetProperty("id").GetString()!;
        return (projectId, reviewId);
    }

    private static async Task<JsonElement> React(HttpClient client, string reviewId, string emoji)
    {
        var response = await client.PostAsJsonAsync($"/reactions/{reviewId}", new { emoji });
        response.EnsureSuccessStatusCode();
        return (await response.Json()).Data();
    }

    [Fact]
    public async Task Review_validation()
    {
        var (projectId, _) = await CreateReview();
        var guest = _factory.Client();

        Assert.Equal(HttpStatusCode.BadRequest, (await guest.PostAsJsonAsync($"/reviews/{projectId}", new { username = "", comment = "x" })).StatusCode);
        Assert.Equal(HttpStatusCode.BadRequest, (await guest.PostAsJsonAsync($"/reviews/{projectId}", new { username = "A", comment = new string('x', 2001) })).StatusCode);
        Assert.Equal(HttpStatusCode.NotFound, (await guest.PostAsJsonAsync($"/reviews/{Guid.NewGuid()}", new { username = "A", comment = "x" })).StatusCode);
    }

    [Fact]
    public async Task Guest_cannot_edit_or_delete_review_but_admin_can()
    {
        var (_, reviewId) = await CreateReview();
        var guest = _factory.Client();
        var admin = await _factory.AdminClient();

        Assert.Equal(HttpStatusCode.Unauthorized, (await guest.PatchAsJsonAsync($"/reviews/{reviewId}", new { comment = "hacked" })).StatusCode);
        Assert.Equal(HttpStatusCode.Unauthorized, (await guest.DeleteAsync($"/reviews/{reviewId}")).StatusCode);

        Assert.Equal(HttpStatusCode.OK, (await admin.PatchAsJsonAsync($"/reviews/{reviewId}", new { comment = "edited" })).StatusCode);
        Assert.Equal(HttpStatusCode.OK, (await admin.DeleteAsync($"/reviews/{reviewId}")).StatusCode);
        Assert.Equal(HttpStatusCode.NotFound, (await guest.GetAsync($"/reviews/{reviewId}")).StatusCode);
    }

    [Fact]
    public async Task Same_ip_can_react_only_once_per_emoji()
    {
        var (_, reviewId) = await CreateReview();
        var first = _factory.Client("1.1.1.1");
        var second = _factory.Client("2.2.2.2");

        Assert.Equal(1, (await React(first, reviewId, "🔥")).GetProperty("count").GetInt32());
        Assert.Equal(1, (await React(first, reviewId, "🔥")).GetProperty("count").GetInt32());
        Assert.Equal(2, (await React(second, reviewId, "🔥")).GetProperty("count").GetInt32());
        Assert.Equal(1, (await React(first, reviewId, "👍")).GetProperty("count").GetInt32());
    }

    [Fact]
    public async Task Removing_reaction_removes_only_own_vote()
    {
        var (_, reviewId) = await CreateReview();
        var owner = _factory.Client("3.3.3.3");
        var stranger = _factory.Client("4.4.4.4");

        await React(owner, reviewId, "❤️");

        var strangerRemove = await stranger.DeleteAsync($"/reactions/review/{reviewId}?emoji={Uri.EscapeDataString("❤️")}");
        Assert.Equal(1, (await strangerRemove.Json()).Data().GetProperty("count").GetInt32());

        var ownerRemove = await owner.DeleteAsync($"/reactions/review/{reviewId}?emoji={Uri.EscapeDataString("❤️")}");
        Assert.Equal(0, (await ownerRemove.Json()).Data().GetProperty("count").GetInt32());

        var reactions = await (await owner.GetAsync($"/reviews/{reviewId}")).Json();
        Assert.Equal(0, reactions.Data().GetProperty("reactions").GetArrayLength());
    }

    [Fact]
    public async Task Reviews_show_which_reactions_are_mine()
    {
        var (projectId, reviewId) = await CreateReview();
        var me = _factory.Client("5.5.5.5");
        var other = _factory.Client("6.6.6.6");

        await React(me, reviewId, "😂");

        var mine = await (await me.GetAsync($"/reviews/project/{projectId}")).Json();
        var theirs = await (await other.GetAsync($"/reviews/project/{projectId}")).Json();

        Assert.True(mine[0].GetProperty("reactions")[0].GetProperty("reactedByMe").GetBoolean());
        Assert.False(theirs[0].GetProperty("reactions")[0].GetProperty("reactedByMe").GetBoolean());
    }

    [Fact]
    public async Task Invalid_emoji_and_guest_delete_are_rejected()
    {
        var (_, reviewId) = await CreateReview();
        var guest = _factory.Client();

        Assert.Equal(HttpStatusCode.BadRequest, (await guest.PostAsJsonAsync($"/reactions/{reviewId}", new { emoji = "💩" })).StatusCode);

        var reaction = await React(guest, reviewId, "👍");
        var id = reaction.GetProperty("id").GetString();
        Assert.Equal(HttpStatusCode.Unauthorized, (await guest.DeleteAsync($"/reactions/{id}")).StatusCode);

        var admin = await _factory.AdminClient();
        Assert.Equal(HttpStatusCode.OK, (await admin.DeleteAsync($"/reactions/{id}")).StatusCode);
    }
}
