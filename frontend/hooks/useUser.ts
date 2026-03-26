// hooks/useUser.ts
'use client';

import { useAuth } from '@/context/AuthContext';
import { useEffect, useState } from 'react';

interface UserData {
  firebaseUID: string | null;
  email: string | null;
  displayName?: string | null;
  role?: string;
  profileCompleted?: boolean;
}

export function useUser() {
  const { user, loading, isAuthenticated } = useAuth();
  const [userData, setUserData] = useState<UserData | null>(null);
  const [userLoading, setUserLoading] = useState(true);

  useEffect(() => {
    if (!isAuthenticated || !user) {
      setUserData(null);
      setUserLoading(false);
      return;
    }

    const fetchUserData = async () => {
      try {
        // Get MongoDB user profile data from backend
        const token = localStorage.getItem('firebaseToken');
        const response = await fetch(
          `${process.env.NEXT_PUBLIC_API_URL}/api/profile`,
          {
            headers: {
              Authorization: `Bearer ${token}`,
            },
          }
        );

        if (response.ok) {
          const data = await response.json();
          setUserData({
            firebaseUID: user.uid,
            email: user.email,
            displayName: user.displayName || user.email?.split('@')[0] || null,
            role: data.role,
            profileCompleted: data.profileCompleted,
          });
        } else {
          // User profile doesn't exist yet
          setUserData({
            firebaseUID: user.uid,
            email: user.email,
            displayName: user.displayName || user.email?.split('@')[0] || null,
          });
        }
      } catch (error) {
        console.error('Error fetching user data:', error);
        setUserData({
          firebaseUID: user.uid,
          email: user.email,
          displayName: user.displayName || user.email?.split('@')[0] || null,
        });
      } finally {
        setUserLoading(false);
      }
    };

    fetchUserData();
  }, [isAuthenticated, user, loading]);

  return {
    user: userData,
    isLoading: userLoading || loading,
    isSignedIn: isAuthenticated,
  };
}
