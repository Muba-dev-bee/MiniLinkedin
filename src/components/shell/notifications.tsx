
'use client';
import { useState, useMemo } from 'react';
import { useNotifications } from '@/lib/api';
import { Button } from '@/components/ui/button';
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from '@/components/ui/sheet';
import { Bell, Heart, MessageCircle, UserPlus, Sparkles } from 'lucide-react';
import { formatDistanceToNow } from 'date-fns';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import Link from 'next/link';
import type { Notification } from '@/lib/types';
import { Skeleton } from '../ui/skeleton';

const LAST_VIEWED_KEY = 'notificationsLastViewed';

export function Notifications() {
  const [isOpen, setIsOpen] = useState(false);
  const [lastViewed, setLastViewed] = useState<string>(() => {
    if (typeof window !== 'undefined') {
      return localStorage.getItem(LAST_VIEWED_KEY) || new Date(0).toISOString();
    }
    return new Date(0).toISOString();
  });

  const { data, isLoading } = useNotifications();

  const handleOpenChange = (open: boolean) => {
    setIsOpen(open);
    if (open) {
      const now = new Date().toISOString();
      localStorage.setItem(LAST_VIEWED_KEY, now);
      setLastViewed(now);
    }
  };

  const unreadCount = useMemo(() => {
    if (!data?.notifications) return 0;
    return data.notifications.filter(
      (n) => new Date(n.createdAt) > new Date(lastViewed)
    ).length;
  }, [data, lastViewed]);

  return (
    <Sheet open={isOpen} onOpenChange={handleOpenChange}>
      <SheetTrigger asChild>
        <Button variant="ghost" size="icon" className="relative">
          <Bell className="h-5 w-5" />
          {unreadCount > 0 && (
            <span className="absolute top-0 right-0 inline-flex items-center justify-center px-2 py-1 text-xs font-bold leading-none text-red-100 transform translate-x-1/2 -translate-y-1/2 bg-red-600 rounded-full">
              {unreadCount}
            </span>
          )}
        </Button>
      </SheetTrigger>
      <SheetContent className="w-full sm:max-w-md">
        <SheetHeader>
          <SheetTitle>Notifications</SheetTitle>
        </SheetHeader>
        <div className="mt-4 space-y-4">
          {isLoading && !data && (
            <>
                <NotificationSkeleton />
                <NotificationSkeleton />
                <NotificationSkeleton />
            </>
          )}
          {data?.notifications && data.notifications.length > 0 ? (
            data.notifications.map((notification) => (
              <NotificationItem key={notification.id} notification={notification} />
            ))
          ) : (
            !isLoading && (
                <div className="text-center py-12 text-muted-foreground">
                    <Sparkles className="mx-auto h-12 w-12" />
                    <h3 className="text-lg font-semibold mt-4">All caught up!</h3>
                    <p>You have no new notifications.</p>
                </div>
            )
          )}
        </div>
      </SheetContent>
    </Sheet>
  );
}

function NotificationItem({ notification }: { notification: Notification }) {
  const getIcon = () => {
    switch (notification.type) {
      case 'like':
        return <Heart className="h-5 w-5 text-red-500" />;
      case 'comment':
        return <MessageCircle className="h-5 w-5 text-blue-500" />;
      case 'follow':
        return <UserPlus className="h-5 w-5 text-green-500" />;
      default:
        return null;
    }
  };

  const content = () => {
    switch (notification.type) {
        case 'like':
            return <>liked your post: <span className='italic'>"{notification.post?.content.substring(0, 30)}..."</span></>;
        case 'comment':
            return <>commented on your post: <span className='italic'>"{notification.post?.content.substring(0, 30)}..."</span></>;
        case 'follow':
            return 'started following you.';
        default:
            return '';
    }
  }

  const link = notification.post ? `/feed#${notification.post.id}` : `/u/${notification.actor.id}`;

  return (
    <Link href={link} className="block p-3 rounded-lg hover:bg-muted -mx-3">
        <div className="flex items-start gap-3">
        <div className="relative">
            <Avatar className="h-10 w-10">
                <AvatarImage src={notification.actor.photoURL} />
                <AvatarFallback>{notification.actor.displayName.charAt(0)}</AvatarFallback>
            </Avatar>
            <div className="absolute -bottom-1 -right-1 bg-background rounded-full p-0.5">
                {getIcon()}
            </div>
        </div>
        <div className="flex-1">
            <p className="text-sm">
            <span className="font-semibold">{notification.actor.displayName}</span>{' '}
            {content()}
            </p>
            <p className="text-xs text-muted-foreground mt-1">
            {formatDistanceToNow(new Date(notification.createdAt), { addSuffix: true })}
            </p>
        </div>
        </div>
    </Link>
  );
}

function NotificationSkeleton() {
    return (
        <div className="flex items-start gap-3 p-3">
            <Skeleton className="h-10 w-10 rounded-full" />
            <div className="flex-1 space-y-2">
                <Skeleton className="h-4 w-4/5" />
                <Skeleton className="h-3 w-1/4" />
            </div>
        </div>
    )
}
