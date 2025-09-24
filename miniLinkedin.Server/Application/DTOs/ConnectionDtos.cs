namespace Application.DTOs;

public class FollowSuggestionDto
{
    public string Id { get; set; } = string.Empty;
    public string DisplayName { get; set; } = string.Empty;
    public string? PhotoUrl { get; set; }
    public int MutualConnections { get; set; }
}


