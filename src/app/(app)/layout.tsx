'use client';

import { withAuth } from '@/components/withAuth';

function AppLayout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}

export default withAuth(AppLayout);
