
'use client';
import { useSearch } from '@/lib/api';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Skeleton } from '@/components/ui/skeleton';
import { Alert, AlertTitle, AlertDescription } from '@/components/ui/alert';
import { Frown, MapPin, Briefcase, Code, User as UserIcon } from 'lucide-react';
import { ConnectButton } from '@/components/social/connect-button';

export default function PublicProfilePage({ params }: { params: { id: string } }) {
  // We use useSearch as a proxy to get a specific user profile
  // In a real app, you'd have a dedicated `useUser(id)` hook.
  const { data, isLoading, isError, error } = useSearch(params.id);
  
  // Since search might return multiple results, find the exact match.
  // This is a workaround.
  const user = data?.users?.find((u: any) => u.id === params.id || u.displayName?.toLowerCase() === params.id.toLowerCase());

  const getInitials = (name?: string) => name ? name.split(' ').map(n => n[0]).join('') : <UserIcon className="h-10 w-10" />;

  const renderDetail = (Icon: React.ElementType, label: string, value: string | undefined | null) => {
    if (!value) return null;
    return (
      <div className="flex items-center gap-3">
        <Icon className="h-5 w-5 text-muted-foreground" />
        <p className="text-sm">
            <span className='font-semibold'>{label}: </span>
            {value}
        </p>
      </div>
    );
  };
  
  const renderSkills = (skills?: string[]) => {
    if (!skills || skills.length === 0) return null;
    return (
        <div className="flex items-start gap-3">
            <Code className="h-5 w-5 text-muted-foreground mt-1" />
            <div>
                <p className="text-sm font-semibold">Skills</p>
                <div className="flex flex-wrap gap-2 mt-1">
                    {skills.map(skill => (
                        <span key={skill} className="px-2 py-1 text-xs bg-secondary text-secondary-foreground rounded-full">{skill}</span>
                    ))}
                </div>
            </div>
      </div>
    )
  }

  if (isLoading) {
    return (
      <div className="max-w-3xl mx-auto p-4 sm:p-6 lg:p-8 space-y-6">
        <Skeleton className="h-32 w-full rounded-lg" />
        <Skeleton className="h-10 w-1/2" />
        <Skeleton className="h-24 w-full" />
      </div>
    );
  }

  if (isError) {
    return (
      <div className="max-w-3xl mx-auto p-4 sm:p-6 lg:p-8">
        <Alert variant="destructive">
          <Frown className="h-4 w-4" />
          <AlertTitle>Error loading profile</AlertTitle>
          <AlertDescription>{error instanceof Error ? error.message : 'An unknown error occurred'}</AlertDescription>
        </Alert>
      </div>
    );
  }

  if (!user) {
    return (
      <div className="max-w-3xl mx-auto p-4 sm:p-6 lg:p-8 text-center">
        <p className="text-muted-foreground">User not found.</p>
      </div>
    );
  }

  return (
    <div className="bg-background min-h-screen">
      <div className="max-w-3xl mx-auto p-4 sm:p-6 lg:p-8">
        <div className="flex flex-col sm:flex-row items-start gap-6">
          <Avatar className="w-24 h-24 sm:w-32 sm:h-32 border-4 border-background ring-2 ring-primary">
            <AvatarImage src={user.photoURL ?? ''} alt={user.displayName ?? ''} />
            <AvatarFallback className="text-3xl">
              {getInitials(user.displayName)}
            </AvatarFallback>
          </Avatar>
          <div className="flex-1 space-y-2">
            <h1 className="text-3xl font-bold">{user.displayName}</h1>
            {user.headline && <p className="text-lg text-muted-foreground">{user.headline}</p>}
            <div className="pt-2">
              <ConnectButton targetUserId={user.id} />
            </div>
          </div>
        </div>

        <div className="mt-8 border-t pt-8 space-y-4">
          {user.bio && (
            <div>
              <h2 className="text-xl font-semibold mb-2">About</h2>
              <p className="text-muted-foreground leading-relaxed">{user.bio}</p>
            </div>
          )}
          {renderDetail(Briefcase, "Works at", user.headline)}
          {renderDetail(MapPin, "Location", user.location)}
          {renderSkills(user.skills)}
        </div>
      </div>
    </div>
  );
}
