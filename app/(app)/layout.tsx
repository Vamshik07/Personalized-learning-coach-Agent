import { MainNav } from '@/components/navigation/main-nav';
import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Dashboard - Learning Coach',
};

interface AppLayoutProps {
  children: React.ReactNode;
}

export default async function AppLayout({ children }: AppLayoutProps) {
  return (
    <>
      <MainNav />
      <main className="min-h-screen bg-slate-50 dark:bg-slate-900">
        {children}
      </main>
    </>
  );
}
