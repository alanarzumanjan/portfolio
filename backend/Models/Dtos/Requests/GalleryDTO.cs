using System.ComponentModel.DataAnnotations;
using Models;

public class GalleryUploadDTO
{
    public IFormFile? File { get; set; }

    [MaxLength(ProjectGalleryImage.MaxCaptionLength)]
    public string? Caption { get; set; }

    public bool IsArchitecture { get; set; }
}

public class GalleryUpdateDTO
{
    [MaxLength(ProjectGalleryImage.MaxCaptionLength)]
    public string? Caption { get; set; }

    public bool? IsArchitecture { get; set; }

    [Range(0, 10000)]
    public int? SortOrder { get; set; }
}
