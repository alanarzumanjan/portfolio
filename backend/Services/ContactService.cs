using Microsoft.EntityFrameworkCore;
using Models;

public record ContactList(List<ContactMessageResponseDTO> Messages, int Unread);

public class ContactService
{
    private readonly AppDbContext _db;
    private readonly IEmailSender _email;

    public ContactService(AppDbContext db, IEmailSender email)
    {
        this._db = db;
        this._email = email;
    }

    public async Task<ContactMessageResponseDTO> SendAsync(ContactsDTO form)
    {
        var contact = new ContactMessage
        {
            Id = Guid.NewGuid(),
            Name = form.Name!.Trim(),
            Email = form.Email!.Trim(),
            Message = form.Message!.Trim(),
            CreatedAt = DateTime.UtcNow
        };

        _db.ContactMessages.Add(contact);
        await _db.SaveChangesAsync();

        await TrySendEmailAsync(contact);
        return ContactMessageResponseDTO.From(contact);
    }

    public async Task<ContactList> GetAllAsync()
    {
        var messages = await _db.ContactMessages
            .AsNoTracking()
            .OrderByDescending(m => m.CreatedAt)
            .ToListAsync();

        return new ContactList(
            messages.Select(ContactMessageResponseDTO.From).ToList(),
            messages.Count(m => !m.IsRead));
    }

    public async Task<ServiceResult<ContactMessageResponseDTO>> SetReadAsync(Guid id, bool isRead)
    {
        var contact = await _db.ContactMessages.FindAsync(id);
        if (contact == null)
            return ServiceResult<ContactMessageResponseDTO>.NotFound("Message not found.");

        contact.IsRead = isRead;
        await _db.SaveChangesAsync();
        return ServiceResult<ContactMessageResponseDTO>.Ok(ContactMessageResponseDTO.From(contact));
    }

    public async Task<ServiceResult<ContactMessageResponseDTO>> ResendAsync(Guid id)
    {
        var contact = await _db.ContactMessages.FindAsync(id);
        if (contact == null)
            return ServiceResult<ContactMessageResponseDTO>.NotFound("Message not found.");

        await TrySendEmailAsync(contact);
        return ServiceResult<ContactMessageResponseDTO>.Ok(ContactMessageResponseDTO.From(contact));
    }

    public async Task<ServiceResult<ContactMessageResponseDTO>> DeleteAsync(Guid id)
    {
        var contact = await _db.ContactMessages.FindAsync(id);
        if (contact == null)
            return ServiceResult<ContactMessageResponseDTO>.NotFound("Message not found.");

        _db.ContactMessages.Remove(contact);
        await _db.SaveChangesAsync();
        return ServiceResult<ContactMessageResponseDTO>.Ok(ContactMessageResponseDTO.From(contact));
    }

    private async Task TrySendEmailAsync(ContactMessage contact)
    {
        try
        {
            await _email.SendAsync(new ContactEmail(
                Subject: $"New message from portfolio: {contact.Name}",
                Text: $"Name: {contact.Name}\nEmail: {contact.Email}\nDate: {contact.CreatedAt:yyyy-MM-dd HH:mm} UTC\n\n{contact.Message}",
                ReplyToName: contact.Name,
                ReplyToEmail: contact.Email));

            contact.EmailSent = true;
            contact.EmailError = null;
        }
        catch (Exception ex)
        {
            var error = ex.GetBaseException().Message;
            Console.WriteLine($"❌ Failed to send email via {_email.Name}: {error}");
            contact.EmailSent = false;
            contact.EmailError = error.Length > 1000 ? error[..1000] : error;
        }

        try
        {
            await _db.SaveChangesAsync();
        }
        catch (Exception ex)
        {
            Console.WriteLine($"❌ Failed to save email status: {ex.Message}");
        }
    }
}
