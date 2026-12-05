using Models;

public class ContactMessageResponseDTO
{
    public Guid Id { get; set; }
    public string Name { get; set; } = "";
    public string Email { get; set; } = "";
    public string Message { get; set; } = "";
    public DateTime CreatedAt { get; set; }
    public bool IsRead { get; set; }
    public bool EmailSent { get; set; }
    public string? EmailError { get; set; }

    public static ContactMessageResponseDTO From(ContactMessage contact) => new()
    {
        Id = contact.Id,
        Name = contact.Name,
        Email = contact.Email,
        Message = contact.Message,
        CreatedAt = contact.CreatedAt,
        IsRead = contact.IsRead,
        EmailSent = contact.EmailSent,
        EmailError = contact.EmailError
    };
}
