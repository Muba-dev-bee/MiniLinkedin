namespace Application.DTOs;

public class UserProfileDto
{
    public string Id { get; set; } = string.Empty;
    public string DisplayName { get; set; } = string.Empty;
    public string? Headline { get; set; }
    public string? Bio { get; set; }
    public string? Location { get; set; }
    public List<string> Skills { get; set; } = new();
    public string? PhotoUrl { get; set; }
}

public class UpdateUserProfileRequest
{
    public string DisplayName { get; set; } = string.Empty;
    public string? Headline { get; set; }
    public string? Bio { get; set; }
    public string? Location { get; set; }
    public List<string> Skills { get; set; } = new();
    public string? PhotoUrl { get; set; }
}


