using Application.Abstractions;
using Application.DTOs;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace Api.Controllers;

[ApiController]
[Route("connections")]
public class ConnectionsController : ControllerBase
{
    private readonly IConnectionService _connections;

    public ConnectionsController(IConnectionService connections)
    {
        _connections = connections;
    }

    [HttpPost("follow/{targetUserId}")]
    [Authorize]
    public async Task<IActionResult> Follow([FromRoute] string targetUserId, CancellationToken ct)
    {
        var uid = User.FindFirst("user_id")?.Value ?? User.FindFirst("sub")?.Value;
        if (string.IsNullOrEmpty(uid)) return Unauthorized();
        await _connections.FollowAsync(uid!, targetUserId, ct);
        return NoContent();
    }

    [HttpDelete("follow/{targetUserId}")]
    [Authorize]
    public async Task<IActionResult> Unfollow([FromRoute] string targetUserId, CancellationToken ct)
    {
        var uid = User.FindFirst("user_id")?.Value ?? User.FindFirst("sub")?.Value;
        if (string.IsNullOrEmpty(uid)) return Unauthorized();
        await _connections.UnfollowAsync(uid!, targetUserId, ct);
        return NoContent();
    }

    [HttpGet("suggestions")]
    [Authorize]
    public async Task<ActionResult<List<FollowSuggestionDto>>> Suggestions(CancellationToken ct)
    {
        var uid = User.FindFirst("user_id")?.Value ?? User.FindFirst("sub")?.Value;
        if (string.IsNullOrEmpty(uid)) return Unauthorized();
        var list = await _connections.SuggestionsAsync(uid!, ct);
        return Ok(list);
    }
}


