namespace Models;

public class Document
{
    public string Key { get; set; } = "";
    public string FileName { get; set; } = "";
    public string ContentType { get; set; } = "";
    public byte[] Data { get; set; } = Array.Empty<byte>();
    public long Size { get; set; }
    public DateTime UpdatedAt { get; set; }
}
