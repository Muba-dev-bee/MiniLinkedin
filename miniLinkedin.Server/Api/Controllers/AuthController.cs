using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace Api.Controllers;

[ApiController]
[Route("auth")]
public class AuthController : ControllerBase
{
    [HttpGet("verify")]
    public IActionResult Verify()
    {
        var uid = User.FindFirst("user_id")?.Value ?? User.FindFirst("sub")?.Value;
        var email = User.FindFirst("email")?.Value;
        if (string.IsNullOrEmpty(uid)) return Unauthorized();
        return Ok(new { uid, email });
    }
}


