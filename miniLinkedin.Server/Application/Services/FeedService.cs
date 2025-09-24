using Application.Abstractions;
using Application.DTOs;
using AutoMapper;
using Domain;
using Infrastructure;
using Microsoft.EntityFrameworkCore;

namespace Application.Services;

public class FeedService : IFeedService
{
    private readonly AppDbContext _db;
    private readonly IMapper _mapper;

    public FeedService(AppDbContext db, IMapper mapper)
    {
        _db = db;
        _mapper = mapper;
    }

    public async Task<List<PostDto>> GetFeedAsync(string uid, DateTime? cursor, int limit, CancellationToken ct = default)
    {
        var sinceFollowed = DateTime.UtcNow.AddHours(-48);
        var followedIds = await _db.Connections.Where(c => c.FollowerId == uid).Select(c => c.FolloweeId).ToListAsync(ct);
        var followedPosts = _db.Posts.AsNoTracking().Where(p => followedIds.Contains(p.UserId) && p.CreatedAt >= sinceFollowed);
        if (cursor.HasValue) followedPosts = followedPosts.Where(p => p.CreatedAt < cursor.Value);

        var recent = await followedPosts.OrderByDescending(p => p.CreatedAt).Take(limit <= 0 ? 20 : limit).ToListAsync(ct);

        var sinceTrending = DateTime.UtcNow.AddHours(-24);
        var trending = await _db.Posts.AsNoTracking()
            .Where(p => p.CreatedAt >= sinceTrending)
            .Select(p => new { Post = p, LikeCount = _db.PostLikes.Count(l => l.PostId == p.Id) })
            .OrderByDescending(x => x.LikeCount)
            .Take(5)
            .Select(x => x.Post)
            .ToListAsync(ct);

        var combined = recent.Concat(trending).GroupBy(p => p.Id).Select(g => g.First()).ToList();

        var results = new List<PostDto>();
        foreach (var p in combined)
        {
            var dto = await BuildDtoAsync(p, uid, ct);
            results.Add(dto);
        }
        return results.OrderByDescending(r => r.CreatedAt).ToList();
    }

    private async Task<PostDto> BuildDtoAsync(Post post, string uid, CancellationToken ct)
    {
        var dto = _mapper.Map<PostDto>(post);
        dto.LikeCount = await _db.PostLikes.CountAsync(l => l.PostId == post.Id, ct);
        dto.CommentCount = await _db.Comments.CountAsync(c => c.PostId == post.Id, ct);
        dto.LikedByMe = await _db.PostLikes.AnyAsync(l => l.PostId == post.Id && l.UserId == uid, ct);
        return dto;
    }
}


