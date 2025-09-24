using Application.Abstractions;
using Application.DTOs;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace Api.Controllers;

[ApiController]
[Route("posts")]
public class PostsController : ControllerBase
{
    private readonly IPostService _posts;

    public PostsController(IPostService posts)
    {
        _posts = posts;
    }

    [HttpPost]
    [Authorize]
    public async Task<ActionResult<PostDto>> Create([FromBody] CreatePostRequest request, CancellationToken ct)
    {
        var uid = User.FindFirst("user_id")?.Value ?? User.FindFirst("sub")?.Value;
        if (string.IsNullOrEmpty(uid)) return Unauthorized();
        var dto = await _posts.CreateAsync(uid!, request, ct);
        return Ok(dto);
    }

    [HttpGet("{id}")]
    [AllowAnonymous]
    public async Task<ActionResult<PostDto>> GetById([FromRoute] Guid id, CancellationToken ct)
    {
        var currentUserId = User.FindFirst("user_id")?.Value ?? User.FindFirst("sub")?.Value;
        var dto = await _posts.GetByIdAsync(id, currentUserId, ct);
        if (dto == null) return NotFound();
        return Ok(dto);
    }

    [HttpGet("{id}/comments")]
    [AllowAnonymous]
    public async Task<ActionResult<List<CommentDto>>> GetComments([FromRoute] Guid id, [FromQuery] DateTime? cursor, [FromQuery] int limit = 20, CancellationToken ct = default)
    {
        var list = await _posts.GetCommentsAsync(id, cursor, limit, ct);
        return Ok(list);
    }

    [HttpPost("{id}/comments")]
    [Authorize]
    public async Task<ActionResult<CommentDto>> AddComment([FromRoute] Guid id, [FromBody] CreateCommentRequest request, CancellationToken ct)
    {
        var uid = User.FindFirst("user_id")?.Value ?? User.FindFirst("sub")?.Value;
        if (string.IsNullOrEmpty(uid)) return Unauthorized();
        var dto = await _posts.AddCommentAsync(id, uid!, request, ct);
        return Ok(dto);
    }

    [HttpPost("{id}/like")]
    [Authorize]
    public async Task<IActionResult> Like([FromRoute] Guid id, CancellationToken ct)
    {
        var uid = User.FindFirst("user_id")?.Value ?? User.FindFirst("sub")?.Value;
        if (string.IsNullOrEmpty(uid)) return Unauthorized();
        await _posts.LikeAsync(id, uid!, ct);
        return NoContent();
    }

    [HttpDelete("{id}/like")]
    [Authorize]
    public async Task<IActionResult> Unlike([FromRoute] Guid id, CancellationToken ct)
    {
        var uid = User.FindFirst("user_id")?.Value ?? User.FindFirst("sub")?.Value;
        if (string.IsNullOrEmpty(uid)) return Unauthorized();
        await _posts.UnlikeAsync(id, uid!, ct);
        return NoContent();
    }
}


