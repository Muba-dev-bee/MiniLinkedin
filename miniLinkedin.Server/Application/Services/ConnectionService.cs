using Application.Abstractions;
using Application.DTOs;
using Infrastructure;
using Microsoft.EntityFrameworkCore;

namespace Application.Services;

public class ConnectionService : IConnectionService
{
    private readonly AppDbContext _db;

    public ConnectionService(AppDbContext db)
    {
        _db = db;
    }

    public async Task FollowAsync(string followerId, string targetUserId, CancellationToken ct = default)
    {
        if (followerId == targetUserId) throw new InvalidOperationException("Cannot follow self");
        var exists = await _db.Connections.AnyAsync(c => c.FollowerId == followerId && c.FolloweeId == targetUserId, ct);
        if (!exists)
        {
            _db.Connections.Add(new Domain.Connection { Id = Guid.NewGuid(), FollowerId = followerId, FolloweeId = targetUserId, Status = Domain.ConnectionStatus.Accepted });
            await _db.SaveChangesAsync(ct);
        }
    }

    public async Task UnfollowAsync(string followerId, string targetUserId, CancellationToken ct = default)
    {
        var existing = await _db.Connections.FirstOrDefaultAsync(c => c.FollowerId == followerId && c.FolloweeId == targetUserId, ct);
        if (existing != null)
        {
            _db.Connections.Remove(existing);
            await _db.SaveChangesAsync(ct);
        }
    }

    public async Task<List<FollowSuggestionDto>> SuggestionsAsync(string uid, CancellationToken ct = default)
    {
        var followedIds = await _db.Connections.Where(c => c.FollowerId == uid).Select(c => c.FolloweeId).ToListAsync(ct);
        var candidates = await _db.UserProfiles.Where(u => u.Id != uid && !followedIds.Contains(u.Id)).ToListAsync(ct);

        var mutualCounts = new Dictionary<string, int>();
        var myFollowees = await _db.Connections.Where(c => c.FollowerId == uid).Select(c => c.FolloweeId).ToListAsync(ct);
        var reverse = await _db.Connections.Where(c => myFollowees.Contains(c.FollowerId)).ToListAsync(ct);
        foreach (var user in candidates)
        {
            var count = reverse.Count(c => c.FolloweeId == user.Id);
            mutualCounts[user.Id] = count;
        }

        return candidates
            .Select(u => new FollowSuggestionDto { Id = u.Id, DisplayName = u.DisplayName, PhotoUrl = u.PhotoUrl, MutualConnections = mutualCounts.GetValueOrDefault(u.Id, 0) })
            .OrderByDescending(x => x.MutualConnections)
            .Take(20)
            .ToList();
    }
}


