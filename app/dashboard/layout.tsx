import { MainNav } from '@/components/navigation/main-nav';

interface DashboardLayoutProps {
  children: React.ReactNode;
}

export default function DashboardLayout({ children }: DashboardLayoutProps) {
  return (
    <>
      <MainNav />
      <main className="min-h-screen bg-slate-50 dark:bg-slate-900">
        {children}
      </main>
    </>
  );
}
