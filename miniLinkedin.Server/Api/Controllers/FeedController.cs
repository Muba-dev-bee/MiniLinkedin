using Application.Abstractions;
using Application.DTOs;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace Api.Controllers;

[ApiController]
[Route("feed")]
public class FeedController : ControllerBase
{
    private readonly IFeedService _feed;

    public FeedController(IFeedService feed)
    {
        _feed = feed;
    }

    [HttpGet]
    [Authorize]
    public async Task<ActionResult<List<PostDto>>> Get([FromQuery] DateTime? cursor, [FromQuery] int limit = 20, CancellationToken ct = default)
    {
        var uid = User.FindFirst("user_id")?.Value ?? User.FindFirst("sub")?.Value;
        if (string.IsNullOrEmpty(uid)) return Unauthorized();
        var list = await _feed.GetFeedAsync(uid!, cursor, limit, ct);
        return Ok(list);
    }
}


