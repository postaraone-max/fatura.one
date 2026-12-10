"use client";

import { useEffect, useState, useCallback } from "react";
import {
  getOfflineDrafts,
  updateOfflineDraftStatus,
  removeOfflineDraft,
  OfflineInvoicePayload,
} from "@/lib/offlineDrafts";

export function useOfflineSync(onSyncSuccess?: () => void) {
  const [isOnline, setIsOnline] = useState<boolean>(true);
  const [pendingDrafts, setPendingDrafts] = useState<OfflineInvoicePayload[]>([]);
  const [isSyncing, setIsSyncing] = useState<boolean>(false);

  const refreshDrafts = useCallback(() => {
    setPendingDrafts(getOfflineDrafts());
  }, []);

  const triggerSync = useCallback(async () => {
    const drafts = getOfflineDrafts().filter((d) => d.syncStatus !== "syncing");
    if (drafts.length === 0 || !navigator.onLine) return;

    setIsSyncing(true);

    for (const draft of drafts) {
      updateOfflineDraftStatus(draft.clientDraftId, "syncing");

      try {
        const response = await fetch("/api/invoices", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(draft),
        });

        if (!response.ok) {
          const errData = await response.json().catch(() => ({}));
          throw new Error(errData.message || `Server responded with ${response.status}`);
        }

        removeOfflineDraft(draft.clientDraftId);
        if (onSyncSuccess) onSyncSuccess();
      } catch (err: any) {
        console.error("Failed to sync offline draft:", draft.clientDraftId, err);
        updateOfflineDraftStatus(draft.clientDraftId, "failed", err.message || "Failed to sync");
      }
    }

    setIsSyncing(false);
    refreshDrafts();
  }, [onSyncSuccess, refreshDrafts]);

  useEffect(() => {
    if (typeof window === "undefined") return;

    setIsOnline(navigator.onLine);
    refreshDrafts();

    const handleOnline = () => {
      setIsOnline(true);
      triggerSync();
    };

    const handleOffline = () => {
      setIsOnline(false);
    };

    const handleDraftsUpdated = () => {
      refreshDrafts();
    };

    window.addEventListener("online", handleOnline);
    window.addEventListener("offline", handleOffline);
    window.addEventListener("fatura:offline-drafts-updated", handleDraftsUpdated);

    return () => {
      window.removeEventListener("online", handleOnline);
      window.removeEventListener("offline", handleOffline);
      window.removeEventListener("fatura:offline-drafts-updated", handleDraftsUpdated);
    };
  }, [refreshDrafts, triggerSync]);

  return {
    isOnline,
    pendingDrafts,
    isSyncing,
    triggerSync,
    refreshDrafts,
  };
}
