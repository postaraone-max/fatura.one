"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import {
  FlushRemindersResult,
  flushUnsyncedReminders,
  SyncableInvoiceTableLike,
} from "@/src/lib/invoices/reminderSyncQueue";

export function useReminderSyncOnReconnect(
  invoicesTable: SyncableInvoiceTableLike | null | undefined,
  endpoint = "/api/invoices/reminder"
) {
  const [isSyncing, setIsSyncing] = useState(false);
  const [lastResult, setLastResult] = useState<FlushRemindersResult | null>(
    null
  );
  const inFlightRef = useRef(false);

  const runFlush = useCallback(async () => {
    if (!invoicesTable || inFlightRef.current) return;
    inFlightRef.current = true;
    setIsSyncing(true);
    try {
      const result = await flushUnsyncedReminders(invoicesTable, endpoint);
      setLastResult(result);
    } finally {
      inFlightRef.current = false;
      setIsSyncing(false);
    }
  }, [invoicesTable, endpoint]);

  useEffect(() => {
    if (!invoicesTable) return;

    void runFlush();

    const handleOnline = () => {
      void runFlush();
    };

    window.addEventListener("online", handleOnline);
    return () => {
      window.removeEventListener("online", handleOnline);
    };
  }, [invoicesTable, runFlush]);

  return {
    isSyncing,
    lastResult,
    flushNow: runFlush,
  };
}