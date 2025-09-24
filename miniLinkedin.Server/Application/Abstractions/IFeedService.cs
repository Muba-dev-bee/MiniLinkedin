using Application.DTOs;

namespace Application.Abstractions;

public interface IFeedService
{
    Task<List<PostDto>> GetFeedAsync(string uid, DateTime? cursor, int limit, CancellationToken ct = default);
}


