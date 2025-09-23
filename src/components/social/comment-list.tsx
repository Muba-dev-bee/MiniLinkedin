
import { formatDistanceToNow } from 'date-fns';
import { Avatar, AvatarImage, AvatarFallback } from '@/components/ui/avatar';
import type { Comment } from '@/lib/types';
import Link from 'next/link';

interface CommentListProps {
  comments: Comment[];
}

export function CommentList({ comments }: CommentListProps) {
  return (
    <div className="pt-4 space-y-4 w-full border-t mt-2">
      {comments.map((comment) => (
        <div key={comment.id} className="flex items-start gap-3">
          <Avatar className="h-8 w-8">
            <AvatarImage src={comment.author.photoURL} />
            <AvatarFallback>{comment.author.displayName.charAt(0)}</AvatarFallback>
          </Avatar>
          <div className="bg-muted p-3 rounded-lg w-full">
            <div className="flex items-center gap-2">
              <Link href={`/u/${comment.author.id}`} className="font-semibold text-sm hover:underline">
                {comment.author.displayName}
              </Link>
              <span className="text-xs text-muted-foreground">
                {formatDistanceToNow(new Date(comment.createdAt), { addSuffix: true })}
              </span>
            </div>
            <p className="text-sm mt-1">{comment.content}</p>
          </div>
        </div>
      ))}
    </div>
  );
}
