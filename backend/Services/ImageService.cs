using System.Text.RegularExpressions;
using Microsoft.EntityFrameworkCore;
using Models;

public class ImageService
{
    public const long MaxImageSize = 5 * 1024 * 1024;

    private static readonly Dictionary<string, string> ContentTypes = new()
    {
        [".png"] = "image/png",
        [".jpg"] = "image/jpeg",
        [".jpeg"] = "image/jpeg",
        [".webp"] = "image/webp"
    };

    private static readonly Regex DbImageUrl = new(@"^/images/([0-9a-fA-F-]{36})$");
    private static readonly Regex FileImageUrl = new(@"^/images/[^/]+\.(png|jpe?g|webp)$", RegexOptions.IgnoreCase);

    private readonly AppDbContext _db;

    public ImageService(AppDbContext db)
    {
        this._db = db;
    }

    public static string ToUrl(Guid id) => $"/images/{id}";

    public static bool TryGetId(string? url, out Guid id)
    {
        id = Guid.Empty;
        if (string.IsNullOrWhiteSpace(url))
            return false;

        var match = DbImageUrl.Match(url);
        return match.Success && Guid.TryParse(match.Groups[1].Value, out id);
    }

    public static string? DetectContentType(byte[] header)
    {
        if (header.Length >= 4 && header[0] == 0x89 && header[1] == 0x50 && header[2] == 0x4E && header[3] == 0x47)
            return "image/png";

        if (header.Length >= 3 && header[0] == 0xFF && header[1] == 0xD8 && header[2] == 0xFF)
            return "image/jpeg";

        if (header.Length >= 12
            && header[0] == 'R' && header[1] == 'I' && header[2] == 'F' && header[3] == 'F'
            && header[8] == 'W' && header[9] == 'E' && header[10] == 'B' && header[11] == 'P')
            return "image/webp";

        return null;
    }

    public async Task<(ProjectImage? Image, string? Error)> SaveAsync(IFormFile file)
    {
        if (file == null || file.Length == 0)
            return (null, "File is empty.");

        if (file.Length > MaxImageSize)
            return (null, "File is too large. Max 5 MB.");

        var extension = Path.GetExtension(file.FileName).ToLowerInvariant();
        if (!ContentTypes.ContainsKey(extension))
            return (null, "Only .png, .jpg, .jpeg, .webp are allowed.");

        using var memory = new MemoryStream();
        await file.CopyToAsync(memory);
        var data = memory.ToArray();

        var contentType = DetectContentType(data);
        if (contentType == null)
            return (null, "File content is not a valid image.");

        var image = new ProjectImage
        {
            Id = Guid.NewGuid(),
            ContentType = contentType,
            Data = data,
            Size = data.LongLength,
            CreatedAt = DateTime.UtcNow
        };

        _db.ProjectImages.Add(image);
        await _db.SaveChangesAsync();
        return (image, null);
    }

    public async Task DeleteIfUnusedAsync(string? url)
    {
        if (!TryGetId(url, out var id))
            return;

        var stillUsed = await _db.Projects.AnyAsync(p => p.ImageUrl == url)
            || await _db.ProjectGalleryImages.AnyAsync(g => g.ImageId == id);
        if (stillUsed)
            return;

        var deleted = await _db.ProjectImages.Where(i => i.Id == id).ExecuteDeleteAsync();
        if (deleted > 0)
            Console.WriteLine($"> Image {id} is deleted (not used anymore)");
    }

    public async Task DeleteOrphansAsync()
    {
        var usedUrls = await _db.Projects
            .Where(p => p.ImageUrl != null)
            .Select(p => p.ImageUrl!)
            .ToListAsync();

        var usedIds = usedUrls
            .Select(url => TryGetId(url, out var id) ? id : Guid.Empty)
            .Where(id => id != Guid.Empty)
            .ToHashSet();

        var galleryIds = await _db.ProjectGalleryImages
            .Select(g => g.ImageId)
            .ToListAsync();
        usedIds.UnionWith(galleryIds);

        var threshold = DateTime.UtcNow.AddHours(-1);
        var orphans = await _db.ProjectImages
            .Where(i => i.CreatedAt < threshold && !usedIds.Contains(i.Id))
            .ExecuteDeleteAsync();

        if (orphans > 0)
            Console.WriteLine($"🧹 Deleted {orphans} unused images");
    }

    public async Task ImportFromFolderAsync(string webRoot)
    {
        var projects = await _db.Projects
            .Where(p => p.ImageUrl != null)
            .ToListAsync();

        var fileProjects = projects
            .Where(p => FileImageUrl.IsMatch(p.ImageUrl!))
            .ToList();

        if (fileProjects.Count == 0)
            return;

        var imported = new Dictionary<string, string>();

        foreach (var project in fileProjects)
        {
            var url = project.ImageUrl!;
            if (imported.TryGetValue(url, out var existingUrl))
            {
                project.ImageUrl = existingUrl;
                continue;
            }

            var path = Path.Combine(webRoot, url.TrimStart('/'));
            if (!File.Exists(path))
            {
                Console.WriteLine($"⚠️ Image file for '{project.Title}' not found: {path}");
                continue;
            }

            var data = await File.ReadAllBytesAsync(path);
            var contentType = DetectContentType(data);
            if (contentType == null)
            {
                Console.WriteLine($"⚠️ File is not a valid image: {path}");
                continue;
            }

            var image = new ProjectImage
            {
                Id = Guid.NewGuid(),
                ContentType = contentType,
                Data = data,
                Size = data.LongLength,
                CreatedAt = DateTime.UtcNow
            };

            _db.ProjectImages.Add(image);
            imported[url] = ToUrl(image.Id);
            project.ImageUrl = imported[url];
        }

        await _db.SaveChangesAsync();
        Console.WriteLine($"📦 Imported {imported.Count} images from {webRoot} into database");
    }
}
