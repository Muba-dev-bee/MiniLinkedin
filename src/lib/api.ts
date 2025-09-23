
import { auth } from '@/lib/firebase';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { type User as FirebaseUser } from 'firebase/auth';
import type { Post, PublicUserWithSocial, PostInput, Notification } from './types';


const API_BASE_URL = process.env.NEXT_PUBLIC_API_BASE_URL || 'http://localhost:3000/api';

async function fetcher(path: string, options: RequestInit = {}): Promise<any> {
  const user = auth.currentUser;
  let idToken: string | null = null;
  if (user) {
    idToken = await user.getIdToken();
  }

  const headers = new Headers(options.headers || {});
  if (idToken) {
    headers.set('Authorization', `Bearer ${idToken}`);
  }
  if (!headers.has('Content-Type') && options.body) {
    headers.set('Content-Type', 'application/json');
  }

  try {
    const response = await fetch(`${API_BASE_URL}${path}`, {
        ...options,
        headers,
    });

    if (!response.ok) {
        const errorBody = await response.json().catch(() => ({ message: 'An unknown error occurred' }));
        throw new Error(errorBody.message || `Request failed with status ${response.status}`);
    }

    if (response.status === 204) { // No content
        return null;
    }

    return response.json();
  } catch (error) {
     console.error(`API call to ${path} failed:`, error);
     // Re-throw the error to be handled by React Query
     throw error;
  }
}

// --- React Query Hooks ---

// User Hooks
export const useMe = () => {
  return useQuery<PublicUserWithSocial>({
    queryKey: ['me'],
    queryFn: () => fetcher('/users/me'),
    enabled: !!auth.currentUser,
    retry: 1,
  });
};

export const useUpdateProfile = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (profileData: Partial<FirebaseUser>) => fetcher('/users/me', {
      method: 'PUT',
      body: JSON.stringify(profileData),
    }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['me'] });
    },
  });
};

// Post Hooks
export const useFeed = () => {
  return useQuery<Post[]>({
    queryKey: ['feed'],
    queryFn: () => fetcher('/posts/feed'),
    enabled: !!auth.currentUser,
  });
};

export const useCreatePost = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (postData: PostInput) => fetcher('/posts', {
      method: 'POST',
      body: JSON.stringify(postData),
    }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['feed'] });
    },
  });
};

export const useLikePost = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (postId: string) => fetcher(`/posts/${postId}/like`, {
      method: 'POST',
    }),
    // onSuccess is handled by optimistic update logic in the component
    // We can add invalidation here as a fallback
    onSettled: (data, error, variables) => {
        if(error) {
            console.error("Like mutation failed, refetching feed", error);
        }
        queryClient.invalidateQueries({ queryKey: ['feed'] });
    }
  });
};

export const useCommentPost = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ postId, comment }: { postId: string; comment: string }) => fetcher(`/posts/${postId}/comment`, {
      method: 'POST',
      body: JSON.stringify({ content: comment }),
    }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['feed'] });
    },
  });
};


// Social Hooks
export const useFollow = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (userId: string) => fetcher(`/users/${userId}/follow`, {
      method: 'POST',
    }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['me'] });
      // Invalidate search to update connect buttons on other pages
      queryClient.invalidateQueries({ queryKey: ['search'] });
    },
  });
};

export const useUnfollow = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (userId: string) => fetcher(`/users/${userId}/unfollow`, {
      method: 'POST',
    }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['me'] });
      queryClient.invalidateQueries({ queryKey: ['search'] });
    },
  });
};


// Search Hook
export const useSearch = (query: string) => {
    return useQuery<{users: PublicUserWithSocial[]}>({
      queryKey: ['search', query],
      queryFn: () => fetcher(`/search?q=${encodeURIComponent(query)}`),
      enabled: !!query,
    });
};

// Notification Hook
export const useNotifications = (since?: string) => {
    const sinceParam = since ? `?since=${encodeURIComponent(since)}` : '';
    return useQuery<{ notifications: Notification[] }>({
        queryKey: ['notifications', since],
        queryFn: () => fetcher(`/notifications${sinceParam}`),
        enabled: !!auth.currentUser,
        refetchInterval: 30 * 1000, // 30 seconds
        refetchIntervalInBackground: true,
    });
};
