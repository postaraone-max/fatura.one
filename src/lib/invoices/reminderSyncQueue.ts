import {
  PersistedInvoiceReminderState,
  syncReminderToServer,
} from "@/src/lib/invoices/reminderStorage";

export interface QueuedReminderInvoice {
  id: string;
  status: string;
  reminderCount?: number;
  lastReminderSentAt?: string | Date | null;
  synced?: boolean;
}

export interface SyncableInvoiceTableLike {
  filter: (predicate: (item: QueuedReminderInvoice) => boolean) => {
    toArray: () => Promise<QueuedReminderInvoice[]>;
  };
  update: (
    key: string,
    changes: Partial<QueuedReminderInvoice> & { synced: boolean }
  ) => Promise<number>;
}

export interface FlushRemindersResult {
  totalUnsynced: number;
  syncedCount: number;
  failedIds: string[];
}

function normalizeReminderState(
  item: QueuedReminderInvoice
): PersistedInvoiceReminderState {
  const isoTimestamp =
    item.lastReminderSentAt instanceof Date
      ? item.lastReminderSentAt.toISOString()
      : item.lastReminderSentAt ?? null;

  return {
    id: item.id,
    status: item.status,
    reminderCount: item.reminderCount ?? 0,
    lastReminderSentAt: isoTimestamp,
    synced: Boolean(item.synced),
  };
}

export async function flushUnsyncedReminders(
  invoicesTable: SyncableInvoiceTableLike,
  endpoint = "/api/invoices/reminder"
): Promise<FlushRemindersResult> {
  if (typeof navigator !== "undefined" && !navigator.onLine) {
    const pending = await invoicesTable
      .filter((inv) => inv.synced === false)
      .toArray();
    return {
      totalUnsynced: pending.length,
      syncedCount: 0,
      failedIds: pending.map((p) => p.id),
    };
  }

  const unsyncedItems = await invoicesTable
    .filter((inv) => inv.synced === false)
    .toArray();

  let syncedCount = 0;
  const failedIds: string[] = [];

  for (const item of unsyncedItems) {
    const state = normalizeReminderState(item);
    try {
      const ok = await syncReminderToServer(state, endpoint);
      if (ok) {
        await invoicesTable.update(item.id, { synced: true });
        syncedCount += 1;
      } else {
        failedIds.push(item.id);
      }
    } catch {
      failedIds.push(item.id);
    }
  }

  return {
    totalUnsynced: unsyncedItems.length,
    syncedCount,
    failedIds,
  };
}