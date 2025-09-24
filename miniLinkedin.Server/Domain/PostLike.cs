using System;

namespace Domain;

public class PostLike
{
    public Guid PostId { get; set; }
    public string UserId { get; set; } = string.Empty;
    public DateTime CreatedAt { get; set; }
}


