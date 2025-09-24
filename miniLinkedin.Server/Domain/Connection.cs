using System;

namespace Domain;

public enum ConnectionStatus
{
    Pending = 0,
    Accepted = 1
}

public class Connection
{
    public Guid Id { get; set; }
    public string FollowerId { get; set; } = string.Empty;
    public string FolloweeId { get; set; } = string.Empty;
    public ConnectionStatus Status { get; set; }
}


