'use client';

import { ReactNode } from 'react';
import { ClerkProviderWrapper } from '@/components/providers/clerk-provider-wrapper';
import { ThemeProvider } from '@/components/providers/theme-provider';
import { Toaster } from '@/components/ui/toaster';

interface LayoutProps {
  children: ReactNode;
}

export function AuthLayout({ children }: LayoutProps) {
  return (
    <ClerkProviderWrapper>
      <ThemeProvider attribute="class" defaultTheme="light" enableSystem>
        {children}
        <Toaster />
      </ThemeProvider>
    </ClerkProviderWrapper>
  );
}
