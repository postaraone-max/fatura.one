import {
  InvoiceOverdueRecord,
  recordReminderSent,
} from "@/src/lib/invoices/overdueReminders";

export interface PersistedInvoiceReminderState {
  id: string;
  status: string;
  reminderCount: number;
  lastReminderSentAt: string | null;
  synced: boolean;
}

export interface InvoiceDexieTableLike {
  update: (
    key: string,
    changes: Partial<InvoiceOverdueRecord> & {
      reminderCount: number;
      lastReminderSentAt: string;
      synced?: boolean;
    }
  ) => Promise<number>;
}

export async function persistReminderInDexie(
  invoicesTable: InvoiceDexieTableLike,
  invoice: InvoiceOverdueRecord & { id: string },
  sentAt: Date = new Date()
): Promise<PersistedInvoiceReminderState> {
  const updated = recordReminderSent(invoice, sentAt);
  const reminderCount = updated.reminderCount ?? 1;
  const lastReminderSentAt =
    typeof updated.lastReminderSentAt === "string"
      ? updated.lastReminderSentAt
      : sentAt.toISOString();

  await invoicesTable.update(invoice.id, {
    status: updated.status,
    reminderCount,
    lastReminderSentAt,
    synced: false,
  });

  return {
    id: invoice.id,
    status: updated.status,
    reminderCount,
    lastReminderSentAt,
    synced: false,
  };
}

export async function syncReminderToServer(
  state: PersistedInvoiceReminderState,
  endpoint = "/api/invoices/reminder"
): Promise<boolean> {
  if (typeof navigator !== "undefined" && !navigator.onLine) {
    return false;
  }

  const response = await fetch(endpoint, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      id: state.id,
      status: state.status,
      reminderCount: state.reminderCount,
      lastReminderSentAt: state.lastReminderSentAt,
    }),
  });

  return response.ok;
}