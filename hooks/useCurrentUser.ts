'use client';

import { useUser } from '@clerk/nextjs';
import { useEffect, useState } from 'react';

interface UseCurrentUserOptions {
  includeSettings?: boolean;
}

export function useCurrentUser(options: UseCurrentUserOptions = {}) {
  const { user: clerkUser, isLoaded } = useUser();
  const [dbUser, setDbUser] = useState<any>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<Error | null>(null);

  useEffect(() => {
    const fetchUser = async () => {
      if (!isLoaded || !clerkUser) {
        setIsLoading(false);
        return;
      }

      try {
        const response = await fetch('/api/profile');
        if (response.ok) {
          const data = await response.json();
          setDbUser(data.data);
        }
      } catch (err) {
        setError(err instanceof Error ? err : new Error('Failed to fetch user'));
      } finally {
        setIsLoading(false);
      }
    };

    fetchUser();
  }, [isLoaded, clerkUser]);

  return {
    user: dbUser,
    clerkUser,
    isLoading: isLoading || !isLoaded,
    error,
  };
}

/**
 * Hook to check if user is authenticated
 */
export function useIsAuthenticated() {
  const { isSignedIn, isLoaded } = useUser();
  return {
    isAuthenticated: isSignedIn,
    isLoaded,
  };
}
