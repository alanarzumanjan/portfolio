using Microsoft.EntityFrameworkCore;
using Models;

public class AppDbContext : DbContext
{
    public AppDbContext(DbContextOptions<AppDbContext> options) : base(options) { }

    public DbSet<Reaction> Reactions { get; set; }
    public DbSet<Review> Reviews { get; set; }
    public DbSet<Project> Projects { get; set; }
    public DbSet<ContactMessage> ContactMessages { get; set; }
    public DbSet<ProjectImage> ProjectImages { get; set; }
    public DbSet<ReactionVote> ReactionVotes { get; set; }
    public DbSet<Document> Documents { get; set; }
    public DbSet<ProjectGalleryImage> ProjectGalleryImages { get; set; }

    protected override void OnModelCreating(ModelBuilder builder)
    {
        builder.Entity<Reaction>()
            .HasIndex(r => new { r.ReviewId, r.Emoji })
            .IsUnique();

        builder.Entity<Review>()
            .HasMany(r => r.Reactions)
            .WithOne(r => r.Review)
            .HasForeignKey(r => r.ReviewId);

        builder.Entity<Project>()
            .HasMany(p => p.Reviews)
            .WithOne(r => r.Project)
            .HasForeignKey(r => r.ProjectId);

        builder.Entity<Project>()
            .Property(p => p.CaseStudy)
            .HasMaxLength(Project.MaxCaseStudyLength);

        builder.Entity<ContactMessage>(e =>
        {
            e.Property(m => m.Name).HasMaxLength(100);
            e.Property(m => m.Email).HasMaxLength(200);
            e.Property(m => m.Message).HasMaxLength(5000);
            e.Property(m => m.EmailError).HasMaxLength(1000);
            e.HasIndex(m => m.CreatedAt);
        });

        builder.Entity<ProjectImage>(e =>
        {
            e.Property(i => i.ContentType).HasMaxLength(50);
        });

        builder.Entity<ReactionVote>(e =>
        {
            e.Property(v => v.Emoji).HasMaxLength(16);
            e.Property(v => v.VoterHash).HasMaxLength(64);
            e.HasIndex(v => new { v.ReviewId, v.Emoji, v.VoterHash }).IsUnique();
            e.HasOne(v => v.Review)
                .WithMany()
                .HasForeignKey(v => v.ReviewId)
                .OnDelete(DeleteBehavior.Cascade);
        });

        builder.Entity<Document>(e =>
        {
            e.HasKey(d => d.Key);
            e.Property(d => d.Key).HasMaxLength(50);
            e.Property(d => d.FileName).HasMaxLength(200);
            e.Property(d => d.ContentType).HasMaxLength(100);
        });

        builder.Entity<ProjectGalleryImage>(e =>
        {
            e.Property(g => g.Caption).HasMaxLength(ProjectGalleryImage.MaxCaptionLength);
            e.HasIndex(g => new { g.ProjectId, g.SortOrder });
            e.HasOne(g => g.Project)
                .WithMany()
                .HasForeignKey(g => g.ProjectId)
                .OnDelete(DeleteBehavior.Cascade);
        });
    }
}