using System.Collections.Generic;

namespace Domain;

public class UserProfile
{
    public string Id { get; set; } = string.Empty; // Firebase UID
    public string DisplayName { get; set; } = string.Empty;
    public string? Headline { get; set; }
    public string? Bio { get; set; }
    public string? Location { get; set; }
    public List<string> Skills { get; set; } = new();
    public string? PhotoUrl { get; set; }
}


