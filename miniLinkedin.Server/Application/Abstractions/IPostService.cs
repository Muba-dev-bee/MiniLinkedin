using Application.DTOs;

namespace Application.Abstractions;

public interface IPostService
{
    Task<PostDto> CreateAsync(string uid, CreatePostRequest request, CancellationToken ct = default);
    Task<PostDto?> GetByIdAsync(Guid id, string? currentUserId, CancellationToken ct = default);
    Task<List<CommentDto>> GetCommentsAsync(Guid postId, DateTime? cursor, int limit, CancellationToken ct = default);
    Task<CommentDto> AddCommentAsync(Guid postId, string uid, CreateCommentRequest request, CancellationToken ct = default);
    Task LikeAsync(Guid postId, string uid, CancellationToken ct = default);
    Task UnlikeAsync(Guid postId, string uid, CancellationToken ct = default);
}


