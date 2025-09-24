using Application.DTOs;

namespace Application.Abstractions;

public interface IProfileService
{
    Task<UserProfileDto> GetOrUpsertMeAsync(string uid, string? displayName, string? photoUrl, CancellationToken ct = default);
    Task<UserProfileDto?> GetByIdAsync(string id, CancellationToken ct = default);
    Task<UserProfileDto> UpdateAsync(string uid, UpdateUserProfileRequest request, CancellationToken ct = default);
}


