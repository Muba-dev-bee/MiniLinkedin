using Application.DTOs;
using AutoMapper;
using Domain;

namespace Application.Mapping;

public class ApplicationProfile : Profile
{
    public ApplicationProfile()
    {
        CreateMap<UserProfile, UserProfileDto>().ReverseMap();
        CreateMap<Post, PostDto>().ReverseMap();
        CreateMap<Comment, CommentDto>().ReverseMap();
    }
}


