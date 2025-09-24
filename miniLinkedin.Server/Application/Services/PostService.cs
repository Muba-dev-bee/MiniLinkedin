using Application.Abstractions;
using Application.DTOs;
using AutoMapper;
using Domain;
using Infrastructure;
using Microsoft.EntityFrameworkCore;

namespace Application.Services;

public class PostService : IPostService
{
    private readonly AppDbContext _db;
    private readonly IMapper _mapper;

    public PostService(AppDbContext db, IMapper mapper)
    {
        _db = db;
        _mapper = mapper;
    }

    public async Task<PostDto> CreateAsync(string uid, CreatePostRequest request, CancellationToken ct = default)
    {
        var entity = new Post
        {
            Id = Guid.NewGuid(),
            UserId = uid,
            Text = request.Text,
            ImageUrl = request.ImageUrl,
            CreatedAt = DateTime.UtcNow
        };
        _db.Posts.Add(entity);
        await _db.SaveChangesAsync(ct);
        return await GetByIdAsync(entity.Id, uid, ct) ?? _mapper.Map<PostDto>(entity);
    }

    public async Task<PostDto?> GetByIdAsync(Guid id, string? currentUserId, CancellationToken ct = default)
    {
        var post = await _db.Posts.AsNoTracking().FirstOrDefaultAsync(p => p.Id == id, ct);
        if (post == null) return null;
        var likeCount = await _db.PostLikes.CountAsync(l => l.PostId == id, ct);
        var commentCount = await _db.Comments.CountAsync(c => c.PostId == id, ct);
        var likedByMe = !string.IsNullOrEmpty(currentUserId) && await _db.PostLikes.AnyAsync(l => l.PostId == id && l.UserId == currentUserId, ct);
        var dto = _mapper.Map<PostDto>(post);
        dto.LikeCount = likeCount;
        dto.CommentCount = commentCount;
        dto.LikedByMe = likedByMe;
        return dto;
    }

    public async Task<List<CommentDto>> GetCommentsAsync(Guid postId, DateTime? cursor, int limit, CancellationToken ct = default)
    {
        var query = _db.Comments.AsNoTracking().Where(c => c.PostId == postId);
        if (cursor.HasValue)
        {
            query = query.Where(c => c.CreatedAt < cursor.Value);
        }
        query = query.OrderByDescending(c => c.CreatedAt).Take(limit <= 0 ? 20 : limit);
        var list = await query.ToListAsync(ct);
        return _mapper.Map<List<CommentDto>>(list);
    }

    public async Task<CommentDto> AddCommentAsync(Guid postId, string uid, CreateCommentRequest request, CancellationToken ct = default)
    {
        var comment = new Comment
        {
            Id = Guid.NewGuid(),
            PostId = postId,
            UserId = uid,
            Text = request.Text,
            CreatedAt = DateTime.UtcNow
        };
        _db.Comments.Add(comment);
        await _db.SaveChangesAsync(ct);
        return _mapper.Map<CommentDto>(comment);
    }

    public async Task LikeAsync(Guid postId, string uid, CancellationToken ct = default)
    {
        var exists = await _db.PostLikes.AnyAsync(l => l.PostId == postId && l.UserId == uid, ct);
        if (!exists)
        {
            _db.PostLikes.Add(new PostLike { PostId = postId, UserId = uid, CreatedAt = DateTime.UtcNow });
            await _db.SaveChangesAsync(ct);
        }
    }

    public async Task UnlikeAsync(Guid postId, string uid, CancellationToken ct = default)
    {
        var like = await _db.PostLikes.FirstOrDefaultAsync(l => l.PostId == postId && l.UserId == uid, ct);
        if (like != null)
        {
            _db.PostLikes.Remove(like);
            await _db.SaveChangesAsync(ct);
        }
    }
}


