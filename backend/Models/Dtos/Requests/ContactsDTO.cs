using System.ComponentModel.DataAnnotations;

public class ContactsDTO
{
    [Required]
    [MinLength(2)]
    [MaxLength(100)]
    public string? Name { get; set; }

    [Required]
    [EmailAddress]
    [MaxLength(200)]
    public string? Email { get; set; }

    [Required]
    [MinLength(5)]
    [MaxLength(5000)]
    public string? Message { get; set; }

    public string? Website { get; set; }
    public string? CaptchaToken { get; set; }
}

public class ContactReadDTO
{
    public bool IsRead { get; set; }
}
