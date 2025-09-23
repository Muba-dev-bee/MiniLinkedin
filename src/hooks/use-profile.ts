'use client';

import { useState, useTransition, useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { useAuth } from './use-auth';
import { useToast } from './use-toast';
import { uploadFile } from '@/lib/storage';
import { updateUserProfile } from '@/lib/auth-client';
import { useRouter } from 'next/navigation';

const profileSchema = z.object({
  displayName: z.string().min(2, { message: 'Name must be at least 2 characters.' }),
});

export function useProfile() {
  const { user } = useAuth();
  const router = useRouter();
  const { toast } = useToast();
  const [isPending, startTransition] = useTransition();
  const [fileToUpload, setFileToUpload] = useState<File | null>(null);
  const [uploadProgress, setUploadProgress] = useState<number | null>(null);
  const [preview, setPreview] = useState<string | null>(null);

  const form = useForm<z.infer<typeof profileSchema>>({
    resolver: zodResolver(profileSchema),
    defaultValues: {
      displayName: '',
    },
  });

  useEffect(() => {
    if (user?.displayName) {
      form.reset({ displayName: user.displayName });
    }
  }, [user, form]);
  
  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0];
      setFileToUpload(file);
      const previewUrl = URL.createObjectURL(file);
      setPreview(previewUrl);
    }
  };

  const onSubmit = (values: z.infer<typeof profileSchema>) => {
    startTransition(async () => {
      let photoURL: string | undefined = undefined;
      
      try {
        if (fileToUpload) {
          photoURL = await uploadFile(fileToUpload, {
            onProgress: setUploadProgress,
          });
          setUploadProgress(null);
        }

        const profileData: { displayName?: string, photoURL?: string } = { ...values };
        if (photoURL) {
          profileData.photoURL = photoURL;
        }

        const result = await updateUserProfile(profileData);

        if (result.error) {
          toast({ variant: 'destructive', title: 'Error', description: result.error });
        } else {
          toast({ title: 'Success', description: 'Profile updated successfully!' });
          // Force a reload of the user object by re-fetching it on navigation
          router.refresh();
        }
      } catch (error: any) {
        toast({ variant: 'destructive', title: 'Upload Failed', description: error.message });
        setUploadProgress(null);
      }
    });
  };

  return { form, isPending, uploadProgress, preview, handleFileChange, onSubmit, user };
}
