"use client";

import { useState } from "react";

type SyncResponse = {
  ok?: boolean;
  alreadySynced?: boolean;
  fortnoxCustomerNumber?: string | null;
  fortnoxDocumentNumber?: string | null;
  fortnoxSyncedAt?: string | null;
  error?: string;
};

type SyncToFortnoxButtonProps = {
  invoiceId: string;
  initialDocumentNumber?: string | null;
  initialSyncedAt?: string | Date | null;
  allowForceResync?: boolean;
  className?: string;
  onSynced?: (result: SyncResponse) => void;
};

export function SyncToFortnoxButton({
  invoiceId,
  initialDocumentNumber = null,
  initialSyncedAt = null,
  allowForceResync = false,
  className = "",
  onSynced,
}: SyncToFortnoxButtonProps) {
  const [syncing, setSyncing] = useState(false);
  const [docNumber, setDocNumber] = useState<string | null>(initialDocumentNumber);
  const [syncedAt, setSyncedAt] = useState<string | null>(
    initialSyncedAt ? new Date(initialSyncedAt).toISOString() : null
  );
  const [statusNote, setStatusNote] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  async function handleSync(force = false) {
    setSyncing(true);
    setError(null);
    setStatusNote(null);

    try {
      const res = await fetch("/api/fortnox/sync-invoice", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ invoiceId, force }),
      });

      const data = (await res.json().catch(() => ({}))) as SyncResponse;

      if (!res.ok || data.ok === false) {
        setError(data.error || `Sync failed (${res.status}).`);
        return;
      }

      if (data.fortnoxDocumentNumber) {
        setDocNumber(String(data.fortnoxDocumentNumber));
      }
      if (data.fortnoxSyncedAt) {
        setSyncedAt(String(data.fortnoxSyncedAt));
      } else if (!syncedAt) {
        setSyncedAt(new Date().toISOString());
      }

      setStatusNote(data.alreadySynced ? "Already synced" : "Synced to Fortnox");
      onSynced?.(data);
    } catch {
      setError("Network error while syncing to Fortnox.");
    } finally {
      setSyncing(false);
    }
  }

  const formattedDate = syncedAt
    ? new Intl.DateTimeFormat("sv-SE", {
        dateStyle: "short",
        timeStyle: "short",
      }).format(new Date(syncedAt))
    : null;

  return (
    <div className={`inline-flex flex-wrap items-center gap-2 ${className}`}>
      {docNumber ? (
        <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-100 px-3 py-1 text-xs font-medium text-emerald-800">
          <span className="h-1.5 w-1.5 rounded-full bg-emerald-600" />
          Synced #{docNumber}
          {formattedDate ? ` · ${formattedDate}` : ""}
        </span>
      ) : (
        <button
          type="button"
          onClick={() => void handleSync(false)}
          disabled={syncing}
          className="rounded-lg bg-slate-900 px-3.5 py-2 text-sm font-medium text-white transition hover:bg-slate-800 disabled:opacity-60"
        >
          {syncing ? "Syncing..." : "Sync to Fortnox"}
        </button>
      )}

      {docNumber && allowForceResync && (
        <button
          type="button"
          onClick={() => void handleSync(true)}
          disabled={syncing}
          className="rounded-lg border border-slate-300 bg-white px-2.5 py-1 text-xs font-medium text-slate-700 transition hover:bg-slate-50 disabled:opacity-60"
        >
          {syncing ? "Syncing..." : "Re-sync"}
        </button>
      )}

      {statusNote && !error && (
        <span className="text-xs text-slate-500">{statusNote}</span>
      )}

      {error && <span className="text-xs text-red-600">{error}</span>}
    </div>
  );
}