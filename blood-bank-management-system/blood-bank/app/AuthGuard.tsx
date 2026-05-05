'use client';
import { useEffect } from 'react';
import { useRouter } from 'next/navigation';

export default function AuthGuard({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  useEffect(() => {
    const user = localStorage.getItem('bb_user');
    if (!user) router.push('/login');
  }, [router]);
  return <>{children}</>;
}
