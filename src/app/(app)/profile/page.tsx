import { ProfileEditor } from '@/components/profile/profile-editor';

export default function ProfilePage() {
  return (
    <div className="min-h-screen p-4 sm:p-6 lg:p-8">
      <div className="mx-auto max-w-4xl">
        <h1 className="text-3xl font-bold tracking-tight mb-8">Edit Profile</h1>
        <ProfileEditor />
      </div>
    </div>
  );
}