"use client";

import React from "react";
import { useOfflineSync } from "@/hooks/useOfflineSync";

interface Props {
  onSynced?: () => void;
}

export default function OfflineStatusBanner({ onSynced }: Props) {
  const { isOnline, pendingDrafts, isSyncing, triggerSync } = useOfflineSync(onSynced);

  if (isOnline && pendingDrafts.length === 0) {
    return null;
  }

  return (
    <div
      className={`w-full px-4 py-3 rounded-lg border mb-4 flex flex-wrap items-center justify-between gap-3 text-sm ${
        !isOnline
          ? "bg-amber-500/10 border-amber-500/30 text-amber-700 dark:text-amber-300"
          : "bg-blue-500/10 border-blue-500/30 text-blue-700 dark:text-blue-300"
      }`}
    >
      <div className="flex items-center gap-2">
        <span className="relative flex h-2.5 w-2.5">
          <span
            className={`animate-ping absolute inline-flex h-full w-full rounded-full opacity-75 ${
              !isOnline ? "bg-amber-400" : "bg-blue-400"
            }`}
          ></span>
          <span
            className={`relative inline-flex rounded-full h-2.5 w-2.5 ${
              !isOnline ? "bg-amber-500" : "bg-blue-500"
            }`}
          ></span>
        </span>
        <span>
          {!isOnline
            ? "You are working offline. Invoices will be saved locally on your device."
            : `${pendingDrafts.length} offline draft(s) ready to sync.`}
        </span>
      </div>

      {pendingDrafts.length > 0 && isOnline && (
        <button
          onClick={() => triggerSync()}
          disabled={isSyncing}
          className="px-3 py-1.5 text-xs font-semibold rounded bg-blue-600 text-white hover:bg-blue-700 disabled:opacity-50 transition"
        >
          {isSyncing ? "Syncing..." : "Sync Now"}
        </button>
      )}
    </div>
  );
}
