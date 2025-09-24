
'use client';
import Link from 'next/link';
import Image from 'next/image';
import { formatDistanceToNow } from 'date-fns';
import { Card, CardHeader, CardContent, CardFooter } from '@/components/ui/card';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Button } from '@/components/ui/button';
import { Heart, MessageCircle } from 'lucide-react';
import { CommentList } from './comment-list';
import type { Post as PostType } from '@/lib/types';
import { useAuth } from '@/hooks/use-auth';
import { useLikePost, useCommentPost } from '@/lib/api';
import { useState } from 'react';
import { Textarea } from '../ui/textarea';
import { useQueryClient } from '@tanstack/react-query';


interface PostProps {
  post: PostType;
  onOptimisticUpdate: (post: PostType) => void;
}

export function Post({ post, onOptimisticUpdate }: PostProps) {
  const { user } = useAuth();
  const queryClient = useQueryClient();
  const [isCommenting, setIsCommenting] = useState(false);
  const [commentText, setCommentText] = useState('');
  
  const likeMutation = useLikePost();
  const commentMutation = useCommentPost();

  const hasLiked = user && post.likes.includes(user.uid);

  const handleLike = () => {
    if (!user) return;
    
    // Optimistic update
    const updatedPost = {
      ...post,
      likes: hasLiked 
        ? post.likes.filter(id => id !== user.uid)
        : [...post.likes, user.uid],
    };
    onOptimisticUpdate(updatedPost);

    likeMutation.mutate(post.id, {
      onError: () => {
        // Revert on error
        onOptimisticUpdate(post);
      },
    });
  };
  
  const handleCommentSubmit = async () => {
    if (!commentText.trim()) return;
    
    commentMutation.mutate({ postId: post.id, comment: commentText }, {
      onSuccess: () => {
        setCommentText('');
        setIsCommenting(false);
        queryClient.invalidateQueries({ queryKey: ['feed'] });
      }
    });
  };

  return (
    <Card>
      <CardHeader className="p-4">
        <div className="flex items-center gap-3">
          <Avatar>
            <AvatarImage src={post.author.photoURL} alt={post.author.displayName} />
            <AvatarFallback>{post.author.displayName.charAt(0)}</AvatarFallback>
          </Avatar>
          <div>
            <Link href={`/u/${post.author.id}`} className="font-semibold hover:underline">
              {post.author.displayName}
            </Link>
            <p className="text-xs text-muted-foreground">
              {formatDistanceToNow(new Date(post.createdAt), { addSuffix: true })}
            </p>
          </div>
        </div>
      </CardHeader>
      <CardContent className="px-4 pb-2 space-y-4">
        <p className="whitespace-pre-wrap">{post.content}</p>
        {post.imageUrl && (
          <div className="relative aspect-video">
            <Image
              src={post.imageUrl}
              alt="Post image"
              fill
              className="rounded-lg object-cover border"
            />
          </div>
        )}
      </CardContent>
      <CardFooter className="p-4 pt-2 flex flex-col items-start gap-2">
        <div className="flex items-center gap-4">
            <div className="flex items-center gap-1">
                <Button variant="ghost" size="sm" onClick={handleLike} disabled={!user || likeMutation.isPending}>
                <Heart className={`h-4 w-4 ${hasLiked ? 'fill-red-500 text-red-500' : ''}`} />
                <span className="sr-only">Like</span>
                </Button>
                <span className="text-sm text-muted-foreground">{post.likes.length}</span>
            </div>
            <div className="flex items-center gap-1">
                <Button variant="ghost" size="sm" onClick={() => setIsCommenting(!isCommenting)}>
                    <MessageCircle className="h-4 w-4" />
                    <span className="sr-only">Comment</span>
                </Button>
                 <span className="text-sm text-muted-foreground">{post.comments.length}</span>
            </div>
        </div>

        {isCommenting && (
          <div className="w-full pt-2 space-y-2">
            <Textarea 
              placeholder='Write a comment...' 
              value={commentText}
              onChange={e => setCommentText(e.target.value)}
              rows={2}
            />
            <Button onClick={handleCommentSubmit} disabled={commentMutation.isPending} size="sm">
              {commentMutation.isPending ? 'Posting...' : 'Post Comment'}
            </Button>
          </div>
        )}
        
        {post.comments.length > 0 && <CommentList comments={post.comments} />}

      </CardFooter>
    </Card>
  );
}
