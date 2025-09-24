using Application.Abstractions;
using Application.DTOs;
using AutoMapper;
using Domain;
using Infrastructure;
using Microsoft.EntityFrameworkCore;

namespace Application.Services;

public class ProfileService : IProfileService
{
    private readonly AppDbContext _db;
    private readonly IMapper _mapper;

    public ProfileService(AppDbContext db, IMapper mapper)
    {
        _db = db;
        _mapper = mapper;
    }

    public async Task<UserProfileDto> GetOrUpsertMeAsync(string uid, string? displayName, string? photoUrl, CancellationToken ct = default)
    {
        var entity = await _db.UserProfiles.FindAsync(new object[] { uid }, ct);
        if (entity == null)
        {
            entity = new UserProfile
            {
                Id = uid,
                DisplayName = displayName ?? uid,
                PhotoUrl = photoUrl
            };
            _db.UserProfiles.Add(entity);
            await _db.SaveChangesAsync(ct);
        }
        return _mapper.Map<UserProfileDto>(entity);
    }

    public async Task<UserProfileDto?> GetByIdAsync(string id, CancellationToken ct = default)
    {
        var entity = await _db.UserProfiles.AsNoTracking().FirstOrDefaultAsync(x => x.Id == id, ct);
        return entity == null ? null : _mapper.Map<UserProfileDto>(entity);
    }

    public async Task<UserProfileDto> UpdateAsync(string uid, UpdateUserProfileRequest request, CancellationToken ct = default)
    {
        var entity = await _db.UserProfiles.FirstOrDefaultAsync(x => x.Id == uid, ct);
        if (entity == null)
        {
            entity = new UserProfile { Id = uid, DisplayName = request.DisplayName };
            _db.UserProfiles.Add(entity);
        }
        entity.DisplayName = request.DisplayName;
        entity.Headline = request.Headline;
        entity.Bio = request.Bio;
        entity.Location = request.Location;
        entity.Skills = request.Skills ?? new List<string>();
        entity.PhotoUrl = request.PhotoUrl;
        await _db.SaveChangesAsync(ct);
        return _mapper.Map<UserProfileDto>(entity);
    }
}


