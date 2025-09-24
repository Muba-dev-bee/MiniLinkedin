using Application.Abstractions;
using Domain;
using Infrastructure;
using Microsoft.EntityFrameworkCore;

namespace Application.Services;

public class NotificationService : INotificationService
{
    private readonly AppDbContext _db;

    public NotificationService(AppDbContext db)
    {
        _db = db;
    }

    public async Task CreateAsync(Notification notification, CancellationToken ct = default)
    {
        if (notification.UserId == notification.FromUserId) return; // skip self
        notification.Id = notification.Id == Guid.Empty ? Guid.NewGuid() : notification.Id;
        notification.CreatedAt = notification.CreatedAt == default ? DateTime.UtcNow : notification.CreatedAt;
        _db.Notifications.Add(notification);
        await _db.SaveChangesAsync(ct);
    }

    public async Task<List<Notification>> GetAsync(string uid, DateTime? since, CancellationToken ct = default)
    {
        var q = _db.Notifications.AsNoTracking().Where(n => n.UserId == uid);
        if (since.HasValue) q = q.Where(n => n.CreatedAt >= since.Value);
        return await q.OrderByDescending(n => n.CreatedAt).ToListAsync(ct);
    }
}


