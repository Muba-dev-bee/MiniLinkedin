using Application.Abstractions;
using Application.DTOs;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace Api.Controllers;

[ApiController]
[Route("profile")]
public class ProfileController : ControllerBase
{
    private readonly IProfileService _profiles;

    public ProfileController(IProfileService profiles)
    {
        _profiles = profiles;
    }

    [HttpGet("me")]
    [Authorize]
    public async Task<ActionResult<UserProfileDto>> Me(CancellationToken ct)
    {
        var uid = User.FindFirst("user_id")?.Value ?? User.FindFirst("sub")?.Value;
        var name = User.FindFirst("name")?.Value;
        var picture = User.FindFirst("picture")?.Value;
        if (string.IsNullOrEmpty(uid)) return Unauthorized();
        var dto = await _profiles.GetOrUpsertMeAsync(uid!, name, picture, ct);
        return Ok(dto);
    }

    [HttpPut]
    [Authorize]
    public async Task<ActionResult<UserProfileDto>> Update([FromBody] UpdateUserProfileRequest request, CancellationToken ct)
    {
        var uid = User.FindFirst("user_id")?.Value ?? User.FindFirst("sub")?.Value;
        if (string.IsNullOrEmpty(uid)) return Unauthorized();
        var dto = await _profiles.UpdateAsync(uid!, request, ct);
        return Ok(dto);
    }

    [HttpGet("{id}")]
    [AllowAnonymous]
    public async Task<ActionResult<UserProfileDto>> GetById([FromRoute] string id, CancellationToken ct)
    {
        var dto = await _profiles.GetByIdAsync(id, ct);
        if (dto == null) return NotFound();
        return Ok(dto);
    }
}


