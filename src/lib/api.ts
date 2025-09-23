
import { auth } from '@/lib/firebase';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { type User } from 'firebase/auth';

const API_BASE_URL = process.env.NEXT_PUBLIC_API_BASE_URL;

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

  const response = await fetch(`${API_BASE_URL}${path}`, {
    ...options,
    headers,
  });

  if (!response.ok) {
    const errorBody = await response.json().catch(() => ({ message: 'An unknown error occurred' }));
    throw new Error(errorBody.message || 'Request failed');
  }

  return response.json();
}

// --- React Query Hooks ---

// User Hooks
export const useMe = () => {
  return useQuery({
    queryKey: ['me'],
    queryFn: () => fetcher('/users/me'),
    enabled: !!auth.currentUser,
  });
};

export const useUpdateProfile = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (profileData: Partial<User>) => fetcher('/users/me', {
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
  return useQuery({
    queryKey: ['feed'],
    queryFn: () => fetcher('/posts/feed'),
  });
};

export const useCreatePost = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (postData: { content: string }) => fetcher('/posts', {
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
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['feed'] });
    },
  });
};

export const useCommentPost = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ postId, comment }: { postId: string, comment: string }) => fetcher(`/posts/${postId}/comment`, {
      method: 'POST',
      body: JSON.stringify({ comment }),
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
    },
  });
};


// Search Hook
export const useSearch = (query: string) => {
    return useQuery({
      queryKey: ['search', query],
      queryFn: () => fetcher(`/search?q=${encodeURIComponent(query)}`),
      enabled: !!query,
    });
};
