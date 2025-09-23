
'use client';

import { useState, useRef } from 'react';
import { Card, CardContent, CardFooter } from '@/components/ui/card';
import { Textarea } from '@/components/ui/textarea';
import { Button } from '@/components/ui/button';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { useAuth } from '@/hooks/use-auth';
import { uploadFile } from '@/lib/storage';
import { toast } from '@/hooks/use-toast';
import { Loader2, Image as ImageIcon, X } from 'lucide-react';
import Image from 'next/image';
import { Progress } from '@/components/ui/progress';

interface PostComposerProps {
  onCreatePost: (content: string, imageUrl?: string) => Promise<void>;
  isCreating: boolean;
}

export function PostComposer({ onCreatePost, isCreating }: PostComposerProps) {
  const { user } = useAuth();
  const [content, setContent] = useState('');
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [imagePreview, setImagePreview] = useState<string | null>(null);
  const [uploadProgress, setUploadProgress] = useState<number | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files?.[0]) {
      const file = e.target.files[0];
      setImageFile(file);
      setImagePreview(URL.createObjectURL(file));
    }
  };

  const removeImage = () => {
    setImageFile(null);
    setImagePreview(null);
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  const handleSubmit = async () => {
    if (!content.trim() && !imageFile) return;

    let imageUrl: string | undefined = undefined;
    if (imageFile) {
      try {
        imageUrl = await uploadFile(imageFile, {
          onProgress: setUploadProgress,
        });
        setUploadProgress(null);
      } catch (error: any) {
        toast({
          variant: 'destructive',
          title: 'Image upload failed',
          description: error.message,
        });
        setUploadProgress(null);
        return;
      }
    }

    await onCreatePost(content, imageUrl);
    setContent('');
    removeImage();
  };

  if (!user) return null;

  return (
    <Card>
      <CardContent className="p-4">
        <div className="flex gap-4">
          <Avatar>
            <AvatarImage src={user.photoURL ?? ''} />
            <AvatarFallback>{user.displayName?.charAt(0) ?? 'U'}</AvatarFallback>
          </Avatar>
          <div className="w-full">
            <Textarea
              placeholder="What's on your mind?"
              value={content}
              onChange={(e) => setContent(e.target.value)}
              className="border-none focus-visible:ring-0 shadow-none p-0"
              rows={3}
              disabled={isCreating}
            />
            {imagePreview && (
              <div className="mt-4 relative">
                <Image src={imagePreview} alt="Image preview" width={500} height={300} className="rounded-lg object-cover w-full max-h-80" />
                <Button variant="destructive" size="icon" className="absolute top-2 right-2 h-7 w-7" onClick={removeImage} disabled={isCreating}>
                  <X className="h-4 w-4" />
                </Button>
                {uploadProgress !== null && <Progress value={uploadProgress} className="absolute bottom-0 rounded-t-none" />}
              </div>
            )}
          </div>
        </div>
      </CardContent>
      <CardFooter className="p-4 pt-0 flex justify-between items-center border-t">
        <Button variant="ghost" size="icon" onClick={() => fileInputRef.current?.click()} disabled={isCreating}>
          <ImageIcon className="h-5 w-5" />
          <span className="sr-only">Add image</span>
        </Button>
        <input type="file" ref={fileInputRef} onChange={handleFileChange} accept="image/*" className="hidden" />

        <Button onClick={handleSubmit} disabled={isCreating || (!content.trim() && !imageFile)}>
          {isCreating && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
          Post
        </Button>
      </CardFooter>
    </Card>
  );
}
