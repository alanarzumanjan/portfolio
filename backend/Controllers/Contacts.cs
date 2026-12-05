using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.AspNetCore.RateLimiting;

namespace Controllers;

[ApiController]
[Route("[controller]")]
[Produces("application/json")]
public class ContactsController : ControllerBase
{
    private readonly ContactService _contacts;
    private readonly SpamGuard _spam;

    public ContactsController(ContactService contacts, SpamGuard spam)
    {
        this._contacts = contacts;
        this._spam = spam;
    }

    [HttpPost]
    [EnableRateLimiting(RateLimits.Contacts)]
    public async Task<ActionResult> SendMessage([FromBody] ContactsDTO form)
    {
        var spam = await _spam.CheckAsync(form.Website, form.CaptchaToken, HttpContext);
        if (spam == SpamCheck.CaptchaFailed)
            return BadRequest("Captcha check failed. Try again.");

        if (spam == SpamCheck.Bot)
            return Ok(new { message = "Message received" });

        try
        {
            var contact = await _contacts.SendAsync(form);
            Console.WriteLine($"> Message from [{contact.Email}] is saved, email sent: {contact.EmailSent}");
            return Ok(new { message = "Message received" });
        }
        catch (Exception ex)
        {
            Console.WriteLine($"❌ Failed to save contact message: {ex.Message}");
            return StatusCode(500, "Failed to save message.");
        }
    }

    [Authorize(Roles = "Admin")]
    [HttpGet]
    public async Task<ActionResult> GetMessages()
    {
        var list = await _contacts.GetAllAsync();

        var message = "> Contact messages list is showed";
        Console.WriteLine(message);
        return Ok(new { message, data = list.Messages, unread = list.Unread });
    }

    [Authorize(Roles = "Admin")]
    [HttpPatch("{id}/read")]
    public async Task<ActionResult> SetRead(Guid id, [FromBody] ContactReadDTO request)
    {
        var result = await _contacts.SetReadAsync(id, request.IsRead);
        return this.ToResponse(result, "> Message status updated");
    }

    [Authorize(Roles = "Admin")]
    [HttpPost("{id}/resend")]
    public async Task<ActionResult> Resend(Guid id)
    {
        var result = await _contacts.ResendAsync(id);
        return this.ToResponse(result, result.Data?.EmailSent == true ? "> Email sent" : "> Email failed");
    }

    [Authorize(Roles = "Admin")]
    [HttpDelete("{id}")]
    public async Task<ActionResult> DeleteMessage(Guid id)
    {
        var result = await _contacts.DeleteAsync(id);
        return this.ToResponse(result, $"> Contact message {id} is deleted");
    }
}
