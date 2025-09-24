
'use client';

import { useSearch } from '@/lib/api';
import { UserCard } from '@/components/social/user-card';
import { Skeleton } from '@/components/ui/skeleton';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { Frown, Users } from 'lucide-react';
import { useAuth } from '@/hooks/use-auth';

// In a real app, this would be a more sophisticated discovery mechanism
const MOCK_USER_QUERY = 'a'; 

export default function NetworkPage() {
  const { user: currentUser } = useAuth();
  const { data: searchResults, isLoading, isError, error } = useSearch(MOCK_USER_QUERY);

  // Filter out the current user from the suggestions
  const suggestions = searchResults?.users?.filter((user: any) => user.id !== currentUser?.uid) || [];

  return (
    <div className="max-w-4xl mx-auto py-8 px-4">
      <div className="flex items-center gap-4 mb-8">
        <Users className="h-8 w-8" />
        <h1 className="text-3xl font-bold tracking-tight">Discover People</h1>
      </div>

      {isLoading && (
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-6">
          <Skeleton className="h-56 w-full" />
          <Skeleton className="h-56 w-full" />
          <Skeleton className="h-56 w-full" />
        </div>
      )}

      {isError && (
        <Alert variant="destructive">
          <Frown className="h-4 w-4" />
          <AlertTitle>Error finding users</AlertTitle>
          <AlertDescription>{error instanceof Error ? error.message : 'An unknown error occurred.'}</AlertDescription>
        </Alert>
      )}

      {suggestions.length > 0 && (
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-6">
          {suggestions.map((user: any) => (
            <UserCard key={user.id} user={user} />
          ))}
        </div>
      )}

      {!isLoading && !isError && suggestions.length === 0 && (
         <div className="text-center py-12 text-muted-foreground">
          <h3 className="text-lg font-semibold">No suggestions right now</h3>
          <p>Check back later to find new people to connect with.</p>
        </div>
      )}
    </div>
  );
}
