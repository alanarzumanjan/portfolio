using Models;

public class DocumentInfoDTO
{
    public string FileName { get; set; } = "";
    public long Size { get; set; }
    public DateTime UpdatedAt { get; set; }

    public static DocumentInfoDTO From(Document document) => new()
    {
        FileName = document.FileName,
        Size = document.Size,
        UpdatedAt = document.UpdatedAt
    };
}
