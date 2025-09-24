using Application.Abstractions;
using Domain;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace Api.Controllers;

[ApiController]
[Route("notifications")]
public class NotificationsController : ControllerBase
{
    private readonly INotificationService _notifications;

    public NotificationsController(INotificationService notifications)
    {
        _notifications = notifications;
    }

    [HttpGet]
    [Authorize]
    public async Task<ActionResult<List<Notification>>> Get([FromQuery] DateTime? since, CancellationToken ct)
    {
        var uid = User.FindFirst("user_id")?.Value ?? User.FindFirst("sub")?.Value;
        if (string.IsNullOrEmpty(uid)) return Unauthorized();
        var list = await _notifications.GetAsync(uid!, since, ct);
        return Ok(list);
    }
}


