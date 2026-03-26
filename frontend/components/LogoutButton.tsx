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
      // Sign out from Firebase
      await signOut(auth);

      // Clear token from localStorage
      localStorage.removeItem('firebaseToken');

      // Redirect to sign-in
      router.push('/sign-in');
    } catch (error) {
      console.error('Logout error:', error);
      alert('Failed to logout');
    } finally {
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
