
'use client';

import { useFollow, useUnfollow, useMe } from '@/lib/api';
import { Button } from '@/components/ui/button';
import { Loader2, UserPlus, UserMinus } from 'lucide-react';
import { useAuth } from '@/hooks/use-auth';

interface ConnectButtonProps {
  targetUserId: string;
}

export function ConnectButton({ targetUserId }: ConnectButtonProps) {
  const { user: currentUser } = useAuth();
  const { data: me, isLoading: isLoadingMe } = useMe();
  const followMutation = useFollow();
  const unfollowMutation = useUnfollow();

  if (!currentUser || currentUser.uid === targetUserId) {
    return null; // Don't show button on own profile or if not logged in
  }

  if (isLoadingMe) {
    return <Button disabled><Loader2 className="animate-spin" /></Button>;
  }

  const isFollowing = me?.following?.includes(targetUserId);
  const mutation = isFollowing ? unfollowMutation : followMutation;

  const handleClick = () => {
    mutation.mutate(targetUserId);
  };

  return (
    <Button
      onClick={handleClick}
      disabled={mutation.isPending}
      variant={isFollowing ? 'outline' : 'default'}
    >
      {mutation.isPending ? (
        <Loader2 className="animate-spin" />
      ) : isFollowing ? (
        <>
          <UserMinus />
          Unfollow
        </>
      ) : (
        <>
          <UserPlus />
          Follow
        </>
      )}
    </Button>
  );
}
