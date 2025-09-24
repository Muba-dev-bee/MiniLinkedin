using Domain;

namespace Application.Abstractions;

public interface INotificationService
{
    Task CreateAsync(Notification notification, CancellationToken ct = default);
    Task<List<Notification>> GetAsync(string uid, DateTime? since, CancellationToken ct = default);
}


