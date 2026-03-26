// hooks/useFirebaseAuth.ts
'use client';

import { useCallback } from 'react';
import { useAuth } from '@/context/AuthContext';

/**
 * Replacement for Clerk's useAuth() hook
 * Returns Firebase token for backward compatibility
 */
export function useFirebaseAuth() {
  const { user, loading } = useAuth();

  const getToken = useCallback(
    async (_options?: { template?: string; forceRefresh?: boolean }) => {
      if (!user) return null;
      try {
        const token = await user.getIdToken(_options?.forceRefresh ?? false);
        return token;
      } catch (error) {
        console.error('Error getting Firebase token:', error);
        return null;
      }
    },
    [user]
  );

  return {
    getToken,
    userId: user?.uid || null,
    isSignedIn: !!user,
    isLoaded: !loading,
  };
}
