namespace Models;

public class ProjectImage
{
    public Guid Id { get; set; }
    public string ContentType { get; set; } = "";
    public byte[] Data { get; set; } = Array.Empty<byte>();
    public long Size { get; set; }
    public DateTime CreatedAt { get; set; }
}
