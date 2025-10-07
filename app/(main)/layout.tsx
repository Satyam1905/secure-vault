'use client';

import { useSession } from '@/lib/SessionProvider';
import { useRouter } from 'next/navigation';
import { useEffect } from 'react';

export default function MainLayout({ children }: { children: React.ReactNode }) {
  const { token } = useSession();
  const router = useRouter();

  useEffect(() => {
    // A simple check. localStorage might be better for persistence.
    // For this to work robustly on refresh, you'd hydrate the session from localStorage.
    if (token === null && !localStorage.getItem('authToken')) {
      router.replace('/login');
    }
  }, [token, router]);

  // To prevent flash of content, you can show a loader here
  if (!token && !localStorage.getItem('authToken')) {
      return <div>Loading...</div>; // or a spinner component
  }

  return <>{children}</>;
}