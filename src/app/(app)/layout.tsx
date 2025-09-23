'use client';

import { AppHeader } from '@/components/shell/header';
import { withAuth } from '@/components/withAuth';

function AppLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-screen flex flex-col">
      <AppHeader />
      <main className="flex-1">{children}</main>
    </div>
  );
}

export default withAuth(AppLayout);
