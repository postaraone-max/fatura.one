"use client";

import { useEffect, useState } from "react";

type StatusResponse = {
  connected: boolean;
  updatedAt: string | null;
};

export function FortnoxConnectionCard() {
  const [loading, setLoading] = useState(true);
  const [working, setWorking] = useState(false);
  const [connected, setConnected] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function loadStatus() {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch("/api/fortnox/status", { cache: "no-store" });
      if (!res.ok) {
        setConnected(false);
        return;
      }
      const data = (await res.json()) as StatusResponse;
      setConnected(Boolean(data.connected));
    } catch {
      setError("Could not check Fortnox status.");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    void loadStatus();
  }, []);

  async function handleDisconnect() {
    setWorking(true);
    setError(null);
    try {
      const res = await fetch("/api/fortnox/disconnect", { method: "POST" });
      if (!res.ok) {
        setError("Failed to disconnect Fortnox.");
        return;
      }
      setConnected(false);
    } catch {
      setError("Network error while disconnecting.");
    } finally {
      setWorking(false);
    }
  }

  return (
    <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2.5">
            <h3 className="text-base font-semibold text-slate-900">Fortnox</h3>
            {loading ? (
              <span className="rounded-full bg-slate-100 px-2.5 py-0.5 text-xs font-medium text-slate-500">
                Checking...
              </span>
            ) : connected ? (
              <span className="rounded-full bg-emerald-100 px-2.5 py-0.5 text-xs font-medium text-emerald-700">
                Connected to Fortnox
              </span>
            ) : (
              <span className="rounded-full bg-slate-100 px-2.5 py-0.5 text-xs font-medium text-slate-600">
                Not connected
              </span>
            )}
          </div>
          <p className="mt-1 text-sm text-slate-500">
            Sync customers and invoices directly to your Fortnox account.
          </p>
        </div>

        <div className="flex items-center gap-2">
          {!loading && connected && (
            <button
              type="button"
              onClick={() => void handleDisconnect()}
              disabled={working}
              className="rounded-lg border border-red-200 bg-red-50 px-3.5 py-2 text-sm font-medium text-red-700 transition hover:bg-red-100 disabled:opacity-60"
            >
              {working ? "Disconnecting..." : "Disconnect"}
            </button>
          )}
          {!loading && !connected && (
            <a
              href="/api/fortnox/connect"
              className="rounded-lg bg-slate-900 px-3.5 py-2 text-sm font-medium text-white transition hover:bg-slate-800"
            >
              Connect Fortnox
            </a>
          )}
        </div>
      </div>

      {error && <p className="mt-3 text-sm text-red-600">{error}</p>}
    </div>
  );
}