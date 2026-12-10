'use client';

import { useEffect } from 'react';
import { signOut } from 'next-auth/react';

export default function LogoutPage() {
  useEffect(() => {
    try {
      localStorage.clear();
      sessionStorage.clear();
    } catch (e) {
      // ignore
    }
    signOut({ callbackUrl: '/login', redirect: true });
  }, []);

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50 dark:bg-gray-900">
      <div className="text-center">
        <h2 className="text-xl font-semibold text-gray-800 dark:text-gray-200">Logging out...</h2>
        <p className="text-sm text-gray-500 mt-2">Clearing session safely.</p>
      </div>
    </div>
  );
}