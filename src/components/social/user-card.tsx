
'use client';

import Link from 'next/link';
import { Card, CardHeader, CardContent } from '@/components/ui/card';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { ConnectButton } from './connect-button';
import type { PublicUser } from '@/lib/types';
import { User } from 'lucide-react';

interface UserCardProps {
  user: PublicUser;
}

export function UserCard({ user }: UserCardProps) {
  const getInitials = (name: string) => name.split(' ').map(n => n[0]).join('');

  return (
    <Card className="flex flex-col items-center text-center p-6">
      <Link href={`/u/${user.id}`}>
        <Avatar className="w-24 h-24 mb-4 ring-2 ring-offset-2 ring-primary ring-offset-background">
          <AvatarImage src={user.photoURL} alt={user.displayName} />
          <AvatarFallback className="text-3xl">
            {user.displayName ? getInitials(user.displayName) : <User className="w-10 h-10"/>}
          </AvatarFallback>
        </Avatar>
      </Link>
      <Link href={`/u/${user.id}`}>
        <h3 className="text-lg font-bold hover:underline">{user.displayName}</h3>
      </Link>
      {user.headline && <p className="text-sm text-muted-foreground mt-1">{user.headline}</p>}
      <div className="mt-4">
        <ConnectButton targetUserId={user.id} />
      </div>
    </Card>
  );
}
