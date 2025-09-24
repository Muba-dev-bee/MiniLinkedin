using Application.Abstractions;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace Api.Controllers;

[ApiController]
[Route("search")]
public class SearchController : ControllerBase
{
    private readonly ISearchService _search;

    public SearchController(ISearchService search)
    {
        _search = search;
    }

    [HttpGet]
    [AllowAnonymous]
    public async Task<ActionResult<object>> Search([FromQuery] string q, CancellationToken ct)
    {
        var (profiles, posts) = await _search.SearchAsync(q, ct);
        return Ok(new { profiles, posts });
    }
}


