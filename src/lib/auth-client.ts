'use client';
import {
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  signInWithPopup,
  GoogleAuthProvider,
  signOut as firebaseSignOut,
  updateProfile,
} from 'firebase/auth';
import { auth } from '@/lib/firebase';
import { z } from 'zod';

const signUpSchema = z.object({
  name: z.string().min(2, { message: 'Name must be at least 2 characters.' }),
  email: z.string().email(),
  password: z.string().min(6, { message: 'Password must be at least 6 characters.' }),
});

export async function signUpWithEmail(values: z.infer<typeof signUpSchema>) {
  const validatedFields = signUpSchema.safeParse(values);

  if (!validatedFields.success) {
    return { error: 'Invalid fields!' };
  }
  
  const { name, email, password } = validatedFields.data;

  try {
    const userCredential = await createUserWithEmailAndPassword(auth, email, password);
    await updateProfile(userCredential.user, { displayName: name });
    return { success: 'User created successfully!', user: userCredential.user };
  } catch (error: any) {
    // Firebase provides specific error codes, we can map them to user-friendly messages
    let message = 'An unknown error occurred.';
    if (error.code === 'auth/email-already-in-use') {
      message = 'This email address is already in use.';
    } else if (error.code === 'auth/weak-password') {
      message = 'The password is too weak.';
    }
    return { error: message };
  }
}

const signInSchema = z.object({
  email: z.string().email(),
  password: z.string().min(1, { message: 'Password is required.' }),
});

export async function signInWithEmail(values: z.infer<typeof signInSchema>) {
  const validatedFields = signInSchema.safeParse(values);

  if (!validatedFields.success) {
    return { error: 'Invalid fields!' };
  }

  const { email, password } = validatedFields.data;

  try {
    const userCredential = await signInWithEmailAndPassword(auth, email, password);
    return { success: 'Signed in successfully!', user: userCredential.user };
  } catch (error: any) {
    let message = 'An unknown error occurred.';
    if (error.code === 'auth/user-not-found' || error.code === 'auth/wrong-password' || error.code === 'auth/invalid-credential') {
      message = 'Invalid email or password.';
    }
    return { error: message };
  }
}

export async function signInWithGoogle() {
  const provider = new GoogleAuthProvider();
  if (process.env.NEXT_PUBLIC_GOOGLE_CLIENT_ID) {
    provider.setCustomParameters({
      'client_id': process.env.NEXT_PUBLIC_GOOGLE_CLIENT_ID
    });
  }
  try {
    const result = await signInWithPopup(auth, provider);
    return { success: 'Signed in successfully!', user: result.user };
  } catch (error: any) {
    let errorMessage = 'Google sign-in was cancelled or failed.';
    if (error.code) {
      errorMessage = `Google Sign-in Error (${error.code}): ${error.message}`;
    }
    return { error: errorMessage };
  }
}

export async function signOut() {
  try {
    await firebaseSignOut(auth);
    return { success: 'Signed out successfully!' };
  } catch (error: any) {
    return { error: 'Failed to sign out.' };
  }
}

const updateProfileSchema = z.object({
    displayName: z.string().min(2, 'Name must be at least 2 characters.').optional(),
    photoURL: z.string().url('Invalid URL.').optional(),
});

export async function updateUserProfile(values: z.infer<typeof updateProfileSchema>) {
    if (!auth.currentUser) {
        return { error: 'You must be logged in to update your profile.' };
    }

    const validatedFields = updateProfileSchema.safeParse(values);
    if (!validatedFields.success) {
        return { error: 'Invalid fields!' };
    }
    
    try {
        await updateProfile(auth.currentUser, validatedFields.data);
        return { success: 'Profile updated successfully!' };
    } catch (error) {
        return { error: 'Failed to update profile.' };
    }
}
