using Application.DTOs;

namespace Application.Abstractions;

public interface ISearchService
{
    Task<(List<UserProfileDto> Profiles, List<PostDto> Posts)> SearchAsync(string query, CancellationToken ct = default);
}


