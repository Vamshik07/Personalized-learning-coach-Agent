'use client';

import dynamic from 'next/dynamic';
import { ReactNode } from 'react';
import { getClerkPublishableKey } from '@/lib/clerk';

const ClerkProvider = dynamic(
  () => import('@clerk/nextjs').then((mod) => mod.ClerkProvider),
  { ssr: false }
);

export function ClerkProviderWrapper({ children }: { children: ReactNode }) {
  const clerkPublishableKey = getClerkPublishableKey();

  if (!clerkPublishableKey) {
    return <>{children}</>;
  }

  return (
    <ClerkProvider 
      publishableKey={clerkPublishableKey}
      appearance={{
        variables: {
          colorPrimary: '#000000',
        },
      }}
    >
      {children}
    </ClerkProvider>
  );
}
