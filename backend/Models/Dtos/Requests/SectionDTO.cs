using System.ComponentModel.DataAnnotations;

public class SectionDTO
{
    [Required]
    [MaxLength(PageSectionDefaults.MaxContentLength)]
    public string? Content { get; set; }
}
