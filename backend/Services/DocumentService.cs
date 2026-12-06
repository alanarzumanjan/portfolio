using Microsoft.EntityFrameworkCore;
using Models;

public class DocumentService
{
    public const string CvKey = "cv";
    public const string AvatarKey = "avatar";
    public const long MaxPdfSize = 5 * 1024 * 1024;

    private readonly AppDbContext _db;

    public DocumentService(AppDbContext db)
    {
        this._db = db;
    }

    public static bool IsPdf(byte[] data) =>
        data.Length >= 5 && data[0] == '%' && data[1] == 'P' && data[2] == 'D' && data[3] == 'F' && data[4] == '-';

    public async Task<Document?> GetAsync(string key)
    {
        return await _db.Documents
            .AsNoTracking()
            .FirstOrDefaultAsync(d => d.Key == key);
    }

    public async Task<ServiceResult<DocumentInfoDTO>> GetInfoAsync(string key)
    {
        var info = await _db.Documents
            .AsNoTracking()
            .Where(d => d.Key == key)
            .Select(d => new DocumentInfoDTO { FileName = d.FileName, Size = d.Size, UpdatedAt = d.UpdatedAt })
            .FirstOrDefaultAsync();

        return info == null
            ? ServiceResult<DocumentInfoDTO>.NotFound("File not found.")
            : ServiceResult<DocumentInfoDTO>.Ok(info);
    }

    public async Task<ServiceResult<DocumentInfoDTO>> SavePdfAsync(string key, IFormFile file)
    {
        if (file == null || file.Length == 0)
            return ServiceResult<DocumentInfoDTO>.BadRequest("File is empty.");

        if (file.Length > MaxPdfSize)
            return ServiceResult<DocumentInfoDTO>.BadRequest("File is too large. Max 5 MB.");

        if (!Path.GetExtension(file.FileName).Equals(".pdf", StringComparison.OrdinalIgnoreCase))
            return ServiceResult<DocumentInfoDTO>.BadRequest("Only .pdf is allowed.");

        using var memory = new MemoryStream();
        await file.CopyToAsync(memory);
        var data = memory.ToArray();

        if (!IsPdf(data))
            return ServiceResult<DocumentInfoDTO>.BadRequest("File content is not a valid PDF.");

        var document = await SaveAsync(key, Path.GetFileName(file.FileName), "application/pdf", data);
        return ServiceResult<DocumentInfoDTO>.Ok(DocumentInfoDTO.From(document));
    }

    public async Task<ServiceResult<DocumentInfoDTO>> SaveImageAsync(string key, IFormFile file)
    {
        if (file == null || file.Length == 0)
            return ServiceResult<DocumentInfoDTO>.BadRequest("File is empty.");

        if (file.Length > ImageService.MaxImageSize)
            return ServiceResult<DocumentInfoDTO>.BadRequest("File is too large. Max 5 MB.");

        using var memory = new MemoryStream();
        await file.CopyToAsync(memory);
        var data = memory.ToArray();

        var contentType = ImageService.DetectContentType(data);
        if (contentType == null)
            return ServiceResult<DocumentInfoDTO>.BadRequest("Only .png, .jpg, .jpeg, .webp are allowed.");

        var document = await SaveAsync(key, Path.GetFileName(file.FileName), contentType, data);
        return ServiceResult<DocumentInfoDTO>.Ok(DocumentInfoDTO.From(document));
    }

    public async Task ImportCvFromFolderAsync(string webRoot)
    {
        if (await _db.Documents.AnyAsync(d => d.Key == CvKey))
            return;

        var folder = Path.Combine(webRoot, CvKey);
        if (!Directory.Exists(folder))
            return;

        var path = Directory.GetFiles(folder, "*.pdf").OrderBy(f => f).FirstOrDefault();
        if (path == null)
            return;

        var data = await File.ReadAllBytesAsync(path);
        if (!IsPdf(data))
        {
            Console.WriteLine($"⚠️ File is not a valid PDF: {path}");
            return;
        }

        await SaveAsync(CvKey, Path.GetFileName(path), "application/pdf", data);
        Console.WriteLine($"📦 Imported CV {Path.GetFileName(path)} into database");
    }

    private async Task<Document> SaveAsync(string key, string fileName, string contentType, byte[] data)
    {
        var document = await _db.Documents.FindAsync(key);
        if (document == null)
        {
            document = new Document { Key = key };
            _db.Documents.Add(document);
        }

        document.FileName = fileName;
        document.ContentType = contentType;
        document.Data = data;
        document.Size = data.LongLength;
        document.UpdatedAt = DateTime.UtcNow;

        await _db.SaveChangesAsync();
        return document;
    }
}
