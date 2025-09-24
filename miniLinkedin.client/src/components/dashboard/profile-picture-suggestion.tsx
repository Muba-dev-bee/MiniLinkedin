'use client';
import { useState, useTransition } from 'react';
import { suggestProfilePicture, type SuggestProfilePictureOutput } from '@/ai/flows/user-profile-picture-suggestion';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { useToast } from '@/hooks/use-toast';
import Image from 'next/image';
import { Skeleton } from '../ui/skeleton';
import { Sparkles, Loader2 } from 'lucide-react';

type ProfilePictureSuggestionProps = {
  name: string;
  email: string;
};

export function ProfilePictureSuggestion({ name, email }: ProfilePictureSuggestionProps) {
  const [isPending, startTransition] = useTransition();
  const [suggestion, setSuggestion] = useState<SuggestProfilePictureOutput | null>(null);
  const { toast } = useToast();

  const handleSuggestPicture = () => {
    startTransition(async () => {
      setSuggestion(null);
      if (!name || !email) {
        toast({
          variant: 'destructive',
          title: 'Error',
          description: 'User name and email are required to suggest a picture.',
        });
        return;
      }
      try {
        const result = await suggestProfilePicture({ name, email });
        setSuggestion(result);
        toast({
          title: 'Suggestion Ready!',
          description: result.reasoning,
        });
      } catch (error: any) {
        toast({
          variant: 'destructive',
          title: 'Suggestion Failed',
          description: error.message || 'An unexpected error occurred.',
        });
      }
    });
  };

  return (
    <Card className="overflow-hidden">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Sparkles className="h-5 w-5 text-primary" />
          AI Profile Picture Suggestion
        </CardTitle>
        <CardDescription>
          Let AI suggest a unique profile picture for you based on your name.
        </CardDescription>
      </CardHeader>
      <CardContent className="min-h-[120px]">
        {isPending && (
          <div className="flex items-center space-x-4 animate-pulse">
            <Skeleton className="h-24 w-24 rounded-full" />
            <div className="space-y-2">
              <Skeleton className="h-4 w-[250px]" />
              <Skeleton className="h-4 w-[200px]" />
            </div>
          </div>
        )}
        {suggestion && !isPending && (
          <div className="flex flex-col sm:flex-row items-center gap-6 rounded-lg border bg-secondary/50 p-4">
            {suggestion.pictureDataUri ? (
              <Image
                src={suggestion.pictureDataUri}
                alt="AI Suggested Profile Picture"
                width={96}
                height={96}
                className="rounded-full bg-muted shadow-md"
              />
            ) : (
               <div className="flex h-24 w-24 items-center justify-center rounded-full bg-muted">
                  <Sparkles className="h-10 w-10 text-muted-foreground" />
               </div>
            )}
            <p className="text-sm text-muted-foreground italic text-center sm:text-left">
              {suggestion.reasoning}
            </p>
          </div>
        )}
      </CardContent>
      <CardFooter className="bg-muted/50 px-6 py-4">
        <Button onClick={handleSuggestPicture} disabled={isPending}>
          {isPending ? (
            <>
              <Loader2 className="mr-2 h-4 w-4 animate-spin" />
              Generating...
            </>
          ) : (
            'Suggest a Picture'
          )}
        </Button>
      </CardFooter>
    </Card>
  );
}
