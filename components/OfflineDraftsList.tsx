"use client";

import React from "react";
import { useOfflineSync } from "@/hooks/useOfflineSync";
import { removeOfflineDraft } from "@/lib/offlineDrafts";

export default function OfflineDraftsList() {
  const { isOnline, pendingDrafts, isSyncing, triggerSync, refreshDrafts } = useOfflineSync();

  if (pendingDrafts.length === 0) {
    return null;
  }

  return (
    <div className="bg-white border border-amber-300 rounded-lg p-4 mb-6 shadow-sm">
      <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
        <div>
          <h2 className="text-base font-semibold text-gray-900">
            Saved Job-Site Drafts ({pendingDrafts.length})
          </h2>
          <p className="text-xs text-gray-600">
            Stored on this device until synced to your account.
          </p>
        </div>

        <button
          onClick={() => triggerSync()}
          disabled={!isOnline || isSyncing}
          className="px-3 py-1.5 text-xs font-semibold rounded bg-blue-600 text-white hover:bg-blue-700 disabled:opacity-50"
        >
          {!isOnline ? "Waiting for connection..." : isSyncing ? "Syncing..." : "Sync Now"}
        </button>
      </div>

      <div className="divide-y divide-gray-100">
        {pendingDrafts.map((draft) => (
          <div
            key={draft.clientDraftId}
            className="py-2.5 flex flex-wrap items-center justify-between gap-2 text-sm"
          >
            <div>
              <span className="font-medium text-gray-900">{draft.clientName || "Unnamed Client"}</span>
              <span className="ml-2 text-gray-600">
                {draft.total} {draft.currency || ""}
              </span>
              <span className="ml-2 text-xs px-2 py-0.5 rounded bg-amber-100 text-amber-800">
                {draft.syncStatus}
              </span>
              {draft.errorMessage && (
                <p className="text-xs text-red-600 mt-0.5">{draft.errorMessage}</p>
              )}
            </div>

            <button
              onClick={() => {
                removeOfflineDraft(draft.clientDraftId);
                refreshDrafts();
              }}
              className="text-xs text-red-600 hover:underline"
            >
              Remove
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}
