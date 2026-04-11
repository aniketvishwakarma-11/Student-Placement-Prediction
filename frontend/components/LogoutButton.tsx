'use client';

import { signOut } from 'firebase/auth';
import { auth } from '@/lib/firebase';
import { useRouter } from 'next/navigation';
import { useState } from 'react';

export function LogoutButton() {
  const [loading, setLoading] = useState(false);
  const router = useRouter();

  const handleLogout = async () => {
    setLoading(true);
    try {
      // Sign out from Firebase with timeout for mobile networks
      const signOutPromise = signOut(auth);
      const timeoutPromise = new Promise((_, reject) =>
        setTimeout(() => reject(new Error('Sign out timeout')), 5000)
      );
      
      try {
        await Promise.race([signOutPromise, timeoutPromise]);
      } catch (error) {
        // Continue even if Firebase signOut times out on slow networks
        console.warn('Firebase signOut timeout/error:', error);
      }

      // Clear token from localStorage
      localStorage.removeItem('firebaseToken');

      // Clear server-side cookies and session
      try {
        await fetch('/api/auth/logout', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
        });
      } catch (error) {
        console.warn('Server logout call failed:', error);
        // Continue anyway - localStorage is already cleared
      }

      // Small delay to ensure all cleanup is done before redirect
      await new Promise(resolve => setTimeout(resolve, 300));

      // Redirect to sign-in
      router.push('/sign-in');
    } catch (error) {
      console.error('Logout error:', error);
      alert('Failed to logout');
      setLoading(false);
    }
  };

  return (
    <button
      onClick={handleLogout}
      disabled={loading}
      className="px-4 py-2 bg-red-600 text-white rounded-md hover:bg-red-700 disabled:bg-gray-400"
    >
      {loading ? 'Logging out...' : 'Logout'}
    </button>
  );
}
