import { getDownloadURL, ref, uploadBytesResumable, type UploadTask } from 'firebase/storage';
import { auth, storage } from '@/lib/firebase';

const MAX_FILE_SIZE_MB = 5;

type UploadFileOptions = {
    onProgress?: (progress: number) => void;
};

export function uploadFile(file: File, options?: UploadFileOptions): Promise<string> {
    return new Promise((resolve, reject) => {
        const user = auth.currentUser;
        if (!user) {
            return reject(new Error('User not authenticated.'));
        }
        
        if (!file.type.startsWith('image/')) {
            return reject(new Error('File is not an image.'));
        }

        if (file.size > MAX_FILE_SIZE_MB * 1024 * 1024) {
            return reject(new Error(`File size must be less than ${MAX_FILE_SIZE_MB} MB.`));
        }

        const storageRef = ref(storage, `users/${user.uid}/profile-picture/${file.name}`);
        const uploadTask: UploadTask = uploadBytesResumable(storageRef, file);

        uploadTask.on('state_changed',
            (snapshot) => {
                const progress = (snapshot.bytesTransferred / snapshot.totalBytes) * 100;
                options?.onProgress?.(progress);
            },
            (error) => {
                reject(error);
            },
            () => {
                getDownloadURL(uploadTask.snapshot.ref).then(resolve).catch(reject);
            }
        );
    });
}
