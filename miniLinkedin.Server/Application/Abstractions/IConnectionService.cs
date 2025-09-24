using Application.DTOs;

namespace Application.Abstractions;

public interface IConnectionService
{
    Task FollowAsync(string followerId, string targetUserId, CancellationToken ct = default);
    Task UnfollowAsync(string followerId, string targetUserId, CancellationToken ct = default);
    Task<List<FollowSuggestionDto>> SuggestionsAsync(string uid, CancellationToken ct = default);
}


