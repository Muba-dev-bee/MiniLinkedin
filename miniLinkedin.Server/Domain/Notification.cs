using System;

namespace Domain;

public enum NotificationType
{
    Like = 0,
    Comment = 1,
    Follow = 2
}

public class Notification
{
    public Guid Id { get; set; }
    public string UserId { get; set; } = string.Empty; // recipient
    public NotificationType Type { get; set; }
    public string FromUserId { get; set; } = string.Empty;
    public Guid? PostId { get; set; }
    public Guid? CommentId { get; set; }
    public DateTime CreatedAt { get; set; }
}


