'use client';
import { useProfile } from '@/hooks/use-profile';
import { Card, CardContent, CardHeader, CardTitle, CardFooter } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { Avatar, AvatarImage, AvatarFallback } from '@/components/ui/avatar';
import { Form, FormField, FormItem, FormLabel, FormControl, FormMessage } from '@/components/ui/form';
import { Progress } from '@/components/ui/progress';
import { Loader2 } from 'lucide-react';

export function ProfileEditor() {
  const {
    form,
    isPending,
    uploadProgress,
    preview,
    handleFileChange,
    onSubmit,
    user
  } = useProfile();

  if (!user) {
    return null;
  }
  
  const getInitials = (name?: string | null) => {
    return name ? name.charAt(0).toUpperCase() : '';
  }

  return (
    <Card>
      <Form {...form}>
        <form onSubmit={form.handleSubmit(onSubmit)}>
          <CardHeader>
            <CardTitle>Your Information</CardTitle>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="flex items-center gap-6">
              <Avatar className="h-24 w-24">
                <AvatarImage src={preview || user.photoURL || ''} alt="User avatar" />
                <AvatarFallback>{getInitials(user.displayName)}</AvatarFallback>
              </Avatar>
              <div className="space-y-2">
                <Label htmlFor="avatar-upload">Profile Picture</Label>
                <Input id="avatar-upload" type="file" accept="image/*" onChange={handleFileChange} disabled={isPending} />
                {uploadProgress !== null && (
                  <div className="flex items-center gap-2">
                    <Progress value={uploadProgress} className="w-full" />
                    <span className="text-sm text-muted-foreground">{Math.round(uploadProgress)}%</span>
                  </div>
                )}
              </div>
            </div>
            <FormField
              control={form.control}
              name="displayName"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Name</FormLabel>
                  <FormControl>
                    <Input {...field} disabled={isPending} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            {/* The following fields require a database like Firestore, which is not set up. */}
            <div className="space-y-2 opacity-50">
              <Label>Headline</Label>
              <Input placeholder="e.g., Senior Developer at Acme Inc." disabled />
            </div>
            <div className="space-y-2 opacity-50">
              <Label>Bio</Label>
              <Textarea placeholder="Tell us about yourself." disabled />
            </div>
            <div className="space-y-2 opacity-50">
              <Label>Location</Label>
              <Input placeholder="e.g., San Francisco, CA" disabled />
            </div>
             <div className="space-y-2 opacity-50">
                <Label>Skills</Label>
                <Input placeholder="e.g., React, Next.js, TypeScript" disabled />
                <p className="text-xs text-muted-foreground">These fields are disabled as they require a database connection.</p>
             </div>
          </CardContent>
          <CardFooter>
            <Button type="submit" disabled={isPending}>
              {isPending && <Loader2 className="animate-spin" />}
              {isPending ? 'Saving...' : 'Save Changes'}
            </Button>
          </CardFooter>
        </form>
      </Form>
    </Card>
  );
}