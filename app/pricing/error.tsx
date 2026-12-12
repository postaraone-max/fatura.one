'use client';

import { useEffect } from 'react';

export default function PricingError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error('Pricing route client error:', error);
  }, [error]);

  return (
    <main className="min-h-screen bg-slate-50 px-4 py-12 text-slate-900">
      <div className="mx-auto max-w-2xl rounded-xl border border-red-200 bg-white p-6 shadow-sm">
        <h1 className="text-xl font-bold text-red-700">Pricing Page Runtime Error</h1>
        <p className="mt-2 text-sm font-medium text-slate-800">
          {error?.message || 'Unknown client-side error'}
        </p>
        {error?.digest ? (
          <p className="mt-1 text-xs text-slate-500">Digest: {error.digest}</p>
        ) : null}
        {error?.stack ? (
          <pre className="mt-4 max-h-64 overflow-auto rounded-lg bg-slate-900 p-3 text-xs text-slate-100">
            {error.stack}
          </pre>
        ) : null}
        <button
          type="button"
          onClick={() => reset()}
          className="mt-4 rounded-lg bg-blue-600 px-4 py-2 text-sm font-semibold text-white hover:bg-blue-700"
        >
          Try again
        </button>
      </div>
    </main>
  );
}