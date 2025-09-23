
'use client';

import { PostComposer } from '@/components/social/post-composer';
import { Post } from '@/components/social/post';
import { useFeed, useCreatePost } from '@/lib/api';
import { Skeleton } from '@/components/ui/skeleton';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { Frown } from 'lucide-react';
import type { Post as PostType } from '@/lib/types';
import { useQueryClient } from '@tanstack/react-query';

export default function FeedPage() {
  const queryClient = useQueryClient();
  const { data: feed, isLoading, isError, error } = useFeed();
  const createPostMutation = useCreatePost();

  const handleCreatePost = async (content: string, imageUrl?: string) => {
    try {
      await createPostMutation.mutateAsync({ content, imageUrl });
    } catch (e) {
      console.error('Failed to create post:', e);
    }
  };
  
  const handleOptimisticUpdate = (updatedPost: PostType) => {
    queryClient.setQueryData(['feed'], (oldFeed: PostType[] | undefined) => {
      if (!oldFeed) return;
      return oldFeed.map(post => post.id === updatedPost.id ? updatedPost : post);
    });
  };

  return (
    <div className="max-w-2xl mx-auto py-8 px-4 space-y-8">
      <PostComposer 
        onCreatePost={handleCreatePost} 
        isCreating={createPostMutation.isPending} 
      />
      
      {isLoading && (
        <div className="space-y-4">
          <Skeleton className="h-48 w-full" />
          <Skeleton className="h-48 w-full" />
        </div>
      )}

      {isError && (
        <Alert variant="destructive">
          <Frown className="h-4 w-4" />
          <AlertTitle>Error loading feed</AlertTitle>
          <AlertDescription>{error instanceof Error ? error.message : 'An unknown error occurred.'}</AlertDescription>
        </Alert>
      )}

      {feed && feed.length === 0 && !isLoading && (
        <div className="text-center py-12 text-muted-foreground">
          <h3 className="text-lg font-semibold">Your feed is empty</h3>
          <p>Follow people to see their posts here.</p>
        </div>
      )}

      {feed && (
        <div className="space-y-6">
          {feed.map((post: any) => (
            <Post key={post.id} post={post} onOptimisticUpdate={handleOptimisticUpdate} />
          ))}
        </div>
      )}
    </div>
  );
}
