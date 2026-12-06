using Models;

public class GalleryImageResponseDTO
{
    public Guid Id { get; set; }
    public string ImageUrl { get; set; } = "";
    public string Caption { get; set; } = "";
    public int SortOrder { get; set; }
    public bool IsArchitecture { get; set; }

    public static GalleryImageResponseDTO From(ProjectGalleryImage image) => new()
    {
        Id = image.Id,
        ImageUrl = ImageService.ToUrl(image.ImageId),
        Caption = image.Caption,
        SortOrder = image.SortOrder,
        IsArchitecture = image.IsArchitecture
    };
}
