export interface OfflineItem {
  description: string;
  quantity: number;
  unitPrice: number;
  total: number;
}

export interface OfflineInvoicePayload {
  clientDraftId: string;
  clientId?: string;
  clientName: string;
  clientEmail?: string;
  clientAddress?: string;
  invoiceNumber?: string;
  issueDate: string;
  dueDate: string;
  currency: string;
  items: OfflineItem[];
  subtotal: number;
  taxRate: number;
  taxAmount: number;
  total: number;
  notes?: string;
  createdAt: number;
  syncStatus: "pending" | "syncing" | "failed";
  errorMessage?: string;
}

const STORAGE_KEY = "fatura_offline_drafts_v1";

export function getOfflineDrafts(): OfflineInvoicePayload[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch (err) {
    console.error("Failed to load offline drafts:", err);
    return [];
  }
}

export function saveOfflineDraft(
  draft: Omit<OfflineInvoicePayload, "clientDraftId" | "createdAt" | "syncStatus">
): OfflineInvoicePayload {
  const drafts = getOfflineDrafts();
  const newDraft: OfflineInvoicePayload = {
    ...draft,
    clientDraftId:
      typeof crypto !== "undefined" && crypto.randomUUID
        ? crypto.randomUUID()
        : `draft_${Date.now()}_${Math.random().toString(36).substring(2, 9)}`,
    createdAt: Date.now(),
    syncStatus: "pending",
  };

  drafts.unshift(newDraft);
  localStorage.setItem(STORAGE_KEY, JSON.stringify(drafts));
  window.dispatchEvent(new Event("fatura:offline-drafts-updated"));
  return newDraft;
}

export function updateOfflineDraftStatus(
  clientDraftId: string,
  status: "pending" | "syncing" | "failed",
  errorMessage?: string
): void {
  const drafts = getOfflineDrafts();
  const index = drafts.findIndex((d) => d.clientDraftId === clientDraftId);
  if (index !== -1) {
    drafts[index].syncStatus = status;
    if (errorMessage) drafts[index].errorMessage = errorMessage;
    localStorage.setItem(STORAGE_KEY, JSON.stringify(drafts));
    window.dispatchEvent(new Event("fatura:offline-drafts-updated"));
  }
}

export function removeOfflineDraft(clientDraftId: string): void {
  const drafts = getOfflineDrafts().filter((d) => d.clientDraftId !== clientDraftId);
  localStorage.setItem(STORAGE_KEY, JSON.stringify(drafts));
  window.dispatchEvent(new Event("fatura:offline-drafts-updated"));
}

export function clearAllOfflineDrafts(): void {
  localStorage.removeItem(STORAGE_KEY);
  window.dispatchEvent(new Event("fatura:offline-drafts-updated"));
}
