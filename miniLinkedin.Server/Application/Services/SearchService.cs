using Application.Abstractions;
using Application.DTOs;
using AutoMapper;
using Infrastructure;
using Microsoft.EntityFrameworkCore;

namespace Application.Services;

public class SearchService : ISearchService
{
    private readonly AppDbContext _db;
    private readonly IMapper _mapper;

    public SearchService(AppDbContext db, IMapper mapper)
    {
        _db = db;
        _mapper = mapper;
    }

    public async Task<(List<UserProfileDto> Profiles, List<PostDto> Posts)> SearchAsync(string query, CancellationToken ct = default)
    {
        query = query?.Trim() ?? string.Empty;
        if (string.IsNullOrEmpty(query)) return (new List<UserProfileDto>(), new List<PostDto>());

        var profiles = await _db.UserProfiles.AsNoTracking()
            .Where(u => u.DisplayName.Contains(query) || (u.Headline != null && u.Headline.Contains(query)))
            .ToListAsync(ct);
        var profileDtos = _mapper.Map<List<UserProfileDto>>(profiles);

        var posts = await _db.Posts.AsNoTracking()
            .Where(p => p.Text.Contains(query))
            .OrderByDescending(p => p.CreatedAt)
            .Take(50)
            .ToListAsync(ct);

        var postDtos = new List<PostDto>();
        foreach (var p in posts)
        {
            var likeCount = await _db.PostLikes.CountAsync(l => l.PostId == p.Id, ct);
            var commentCount = await _db.Comments.CountAsync(c => c.PostId == p.Id, ct);
            var dto = _mapper.Map<PostDto>(p);
            dto.LikeCount = likeCount;
            dto.CommentCount = commentCount;
            postDtos.Add(dto);
        }

        return (profileDtos, postDtos);
    }
}


