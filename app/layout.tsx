import type { Metadata } from 'next';
import { Inter } from 'next/font/google';
import { ClerkProviderWrapper } from '@/components/providers/clerk-provider-wrapper';
import { isClerkConfigured } from '@/lib/clerk';
import { ThemeProvider } from '@/components/providers/theme-provider';
import { Toaster } from '@/components/ui/toaster';
import '@/styles/globals.css';

const inter = Inter({ subsets: ['latin'] });

export const metadata: Metadata = {
  title: 'Personalized Learning Coach',
  description: 'Your AI-powered personal study mentor',
  icons: {
    icon: '/favicon.ico',
  },
};

interface RootLayoutProps {
  children: React.ReactNode;
}

export default function RootLayout({ children }: RootLayoutProps) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body className={inter.className}>
        {isClerkConfigured() ? (
          <ClerkProviderWrapper>
            <ThemeProvider attribute="class" defaultTheme="light" enableSystem>
              {children}
              <Toaster />
            </ThemeProvider>
          </ClerkProviderWrapper>
        ) : (
          <ThemeProvider attribute="class" defaultTheme="light" enableSystem>
            {children}
            <Toaster />
          </ThemeProvider>
        )}
      </body>
    </html>
  );
}
