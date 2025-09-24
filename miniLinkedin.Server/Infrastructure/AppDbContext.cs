using System.Text.Json;
using Domain;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.ChangeTracking;
using Microsoft.EntityFrameworkCore.Storage.ValueConversion;

namespace Infrastructure;

public class AppDbContext : DbContext
{
    public AppDbContext(DbContextOptions<AppDbContext> options) : base(options)
    {
    }

    public DbSet<UserProfile> UserProfiles => Set<UserProfile>();
    public DbSet<Post> Posts => Set<Post>();
    public DbSet<PostLike> PostLikes => Set<PostLike>();
    public DbSet<Comment> Comments => Set<Comment>();
    public DbSet<Connection> Connections => Set<Connection>();
    public DbSet<Notification> Notifications => Set<Notification>();

    protected override void OnModelCreating(ModelBuilder modelBuilder)
    {
        base.OnModelCreating(modelBuilder);

        var skillsConverter = new ValueConverter<List<string>, string>(
            v => JsonSerializer.Serialize(v, new JsonSerializerOptions()),
            v => string.IsNullOrWhiteSpace(v)
                ? new List<string>()
                : (JsonSerializer.Deserialize<List<string>>(v, new JsonSerializerOptions()) ?? new List<string>()));
        var skillsComparer = new ValueComparer<List<string>>(
            (a, b) => (a == null && b == null) || (a != null && b != null && a.SequenceEqual(b)),
            v => v == null ? 0 : v.Aggregate(0, (acc, s) => HashCode.Combine(acc, s.GetHashCode())),
            v => v == null ? new List<string>() : v.ToList());

        modelBuilder.Entity<UserProfile>(b =>
        {
            b.HasKey(x => x.Id);
            b.Property(x => x.DisplayName).IsRequired();
            b.Property(x => x.Skills)
                .HasConversion(skillsConverter)
                .Metadata.SetValueComparer(skillsComparer);
        });

        modelBuilder.Entity<Post>(b =>
        {
            b.HasKey(x => x.Id);
            b.Property(x => x.UserId).IsRequired();
            b.Property(x => x.Text).IsRequired();
            b.Property(x => x.CreatedAt).IsRequired();
            b.HasIndex(x => x.CreatedAt);
            b.HasIndex(x => x.UserId);
        });

        modelBuilder.Entity<PostLike>(b =>
        {
            b.HasKey(x => new { x.PostId, x.UserId });
            b.Property(x => x.CreatedAt).IsRequired();
            b.HasIndex(x => x.PostId);
        });

        modelBuilder.Entity<Comment>(b =>
        {
            b.HasKey(x => x.Id);
            b.Property(x => x.PostId).IsRequired();
            b.Property(x => x.UserId).IsRequired();
            b.Property(x => x.Text).IsRequired();
            b.Property(x => x.CreatedAt).IsRequired();
            b.HasIndex(x => x.PostId);
        });

        modelBuilder.Entity<Connection>(b =>
        {
            b.HasKey(x => x.Id);
            b.Property(x => x.FollowerId).IsRequired();
            b.Property(x => x.FolloweeId).IsRequired();
            b.HasIndex(x => new { x.FollowerId, x.FolloweeId }).IsUnique();
        });

        modelBuilder.Entity<Notification>(b =>
        {
            b.HasKey(x => x.Id);
            b.Property(x => x.UserId).IsRequired();
            b.Property(x => x.Type).IsRequired();
            b.Property(x => x.FromUserId).IsRequired();
            b.Property(x => x.CreatedAt).IsRequired();
            b.HasIndex(x => new { x.UserId, x.CreatedAt });
        });
    }
}


