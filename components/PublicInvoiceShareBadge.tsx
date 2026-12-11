'use client';

import { useState } from 'react';

interface PublicInvoiceShareBadgeProps {
  publicToken: string | null | undefined;
  viewCount: number;
}

export function PublicInvoiceShareBadge({
  publicToken,
  viewCount,
}: PublicInvoiceShareBadgeProps) {
  const [copied, setCopied] = useState(false);

  const viewsLabel =
    viewCount <= 0
      ? 'Not viewed yet'
      : viewCount === 1
        ? 'Viewed 1 time'
        : `Viewed ${viewCount} times`;

  const handleCopy = async () => {
    if (!publicToken) return;
    const url = `${window.location.origin}/i/${encodeURIComponent(publicToken)}`;
    try {
      await navigator.clipboard.writeText(url);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      const input = document.createElement('input');
      input.value = url;
      document.body.appendChild(input);
      input.select();
      document.execCommand('copy');
      document.body.removeChild(input);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  return (
    <div className="inline-flex flex-wrap items-center gap-2">
      <span
        className={`text-xs font-medium px-2.5 py-1 rounded-full ${
          viewCount > 0
            ? 'bg-emerald-100 text-emerald-800'
            : 'bg-neutral-100 text-neutral-600'
        }`}
      >
        {viewsLabel}
      </span>

      {publicToken ? (
        <button
          type="button"
          onClick={handleCopy}
          className="text-xs font-medium px-3 py-1 rounded-md border border-neutral-300 bg-white text-neutral-800 hover:bg-neutral-50 transition"
        >
          {copied ? 'Copied!' : 'Copy Public Link'}
        </button>
      ) : (
        <span className="text-xs text-neutral-400">No public link</span>
      )}
    </div>
  );
}