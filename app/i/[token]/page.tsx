import { prisma } from '@/lib/prisma/client';
import Link from 'next/link';
import { PrintButton } from './PrintButton';

export default async function PublicInvoicePage({ params }: { params: Promise<{ token: string }> }) {
  const { token } = await params;
  if (!token || token.length < 16) {
    return <div className="p-8">Not found. <Link href="/">Home</Link></div>;
  }

  const inv = await prisma.invoice.findUnique({
    where: { publicToken: token },
    include: { items: true },
  });

  if (!inv) {
    return <div className="p-8">Not found. <Link href="/">Home</Link></div>;
  }

  const updated = await prisma.invoice.update({
    where: { id: inv.id },
    data: {
      viewCount: { increment: 1 },
      viewedAt: inv.viewedAt ?? new Date(),
      lastViewedAt: new Date(),
    },
    include: { items: true },
  });

  const subtotal = updated.items.reduce((sum, item) => sum + item.quantity * item.price, 0);
  const taxAmount = Math.max(0, updated.total - subtotal);
  const issuedDateLabel = new Date(updated.createdAt).toLocaleDateString('en-CA');

  const shareUrl = `https://www.fatura.one/i/${encodeURIComponent(token)}`;
  const whatsappText = encodeURIComponent(
    `Invoice #${updated.invoiceNumber} (${updated.total.toFixed(2)} ${updated.currency}) - Issued: ${issuedDateLabel}\n${shareUrl}`
  );
  const whatsappHref = `https://wa.me/?text=${whatsappText}`;

  return (
    <div className="p-6 sm:p-10 max-w-2xl mx-auto space-y-6 print:p-0">
      <div className="flex flex-wrap items-start justify-between gap-4 border-b pb-4">
        <div>
          <h1 className="text-2xl font-bold">Invoice #{updated.invoiceNumber}</h1>
          <p className="text-sm text-neutral-600 mt-1">Billed to: {updated.customerName}</p>
          <p className="text-sm text-neutral-600">Issued: {issuedDateLabel}</p>
        </div>
        <div className="flex flex-col items-end gap-2">
          <span className="text-xs font-semibold uppercase tracking-wide px-2.5 py-1 rounded bg-neutral-100">
            {updated.status}
          </span>
          <div className="flex items-center gap-2 print:hidden">
            <PrintButton />
            <a
              href={whatsappHref}
              target="_blank"
              rel="noopener noreferrer"
              className="px-4 py-2 text-sm font-medium rounded-md border border-neutral-300 hover:bg-neutral-50"
            >
              Share on WhatsApp
            </a>
          </div>
        </div>
      </div>

      <div className="border rounded-md overflow-hidden">
        <table className="w-full text-sm">
          <thead className="bg-neutral-50 text-left text-neutral-600 border-b">
            <tr>
              <th className="p-3 font-medium">Description</th>
              <th className="p-3 font-medium text-right">Qty</th>
              <th className="p-3 font-medium text-right">Price</th>
              <th className="p-3 font-medium text-right">Amount</th>
            </tr>
          </thead>
          <tbody className="divide-y">
            {updated.items.map((item) => (
              <tr key={item.id}>
                <td className="p-3">{item.description}</td>
                <td className="p-3 text-right">{item.quantity}</td>
                <td className="p-3 text-right">{item.price.toFixed(2)}</td>
                <td className="p-3 text-right font-medium">
                  {(item.quantity * item.price).toFixed(2)} {updated.currency}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className="ml-auto max-w-xs space-y-1.5 text-sm">
        <div className="flex justify-between text-neutral-600">
          <span>Subtotal</span>
          <span>{subtotal.toFixed(2)} {updated.currency}</span>
        </div>
        {taxAmount > 0 && (
          <div className="flex justify-between text-neutral-600">
            <span>Tax / VAT</span>
            <span>{taxAmount.toFixed(2)} {updated.currency}</span>
          </div>
        )}
        <div className="flex justify-between text-base font-bold border-t pt-2">
          <span>Total</span>
          <span>{updated.total.toFixed(2)} {updated.currency}</span>
        </div>
      </div>
      <div
        data-testid="payment-qr-section"
        className="mt-6 rounded-xl border border-neutral-200 bg-neutral-50 p-4 text-sm"
      >
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="space-y-1">
            <p className="text-xs font-semibold uppercase tracking-wider text-neutral-500">
              Payment Details
            </p>
            {(() => {
              const inv = updated as Record<string, unknown>;
              const beneficiary =
                typeof inv.bankAccountName === "string" && inv.bankAccountName.trim()
                  ? inv.bankAccountName.trim()
                  : typeof inv.senderName === "string" && inv.senderName.trim()
                  ? inv.senderName.trim()
                  : "";
              const bankName =
                typeof inv.bankName === "string" && inv.bankName.trim()
                  ? inv.bankName.trim()
                  : "";
              const account =
                typeof inv.bankAccount === "string" && inv.bankAccount.trim()
                  ? inv.bankAccount.trim()
                  : typeof inv.iban === "string" && inv.iban.trim()
                  ? inv.iban.trim()
                  : typeof inv.bankgiro === "string" && inv.bankgiro.trim()
                  ? inv.bankgiro.trim()
                  : typeof inv.plusgiro === "string" && inv.plusgiro.trim()
                  ? inv.plusgiro.trim()
                  : "";
              const swish =
                typeof inv.swishNumber === "string" && inv.swishNumber.trim()
                  ? inv.swishNumber.trim()
                  : typeof inv.swish === "string" && inv.swish.trim()
                  ? inv.swish.trim()
                  : "";
              const reference =
                typeof inv.invoiceNumber === "string" && inv.invoiceNumber.trim()
                  ? inv.invoiceNumber.trim()
                  : typeof inv.id === "string" && inv.id.trim()
                  ? inv.id.trim()
                  : "";

              return (
                <div className="space-y-0.5 text-neutral-800">
                  {beneficiary && <p><span className="text-neutral-500">Beneficiary:</span> {beneficiary}</p>}
                  {bankName && <p><span className="text-neutral-500">Bank:</span> {bankName}</p>}
                  {account && <p><span className="text-neutral-500">Account / Giro / IBAN:</span> <span className="font-mono">{account}</span></p>}
                  {swish && <p><span className="text-neutral-500">Swish:</span> <span className="font-mono">{swish}</span></p>}
                  {reference && <p><span className="text-neutral-500">Reference:</span> <span className="font-mono">{reference}</span></p>}
                  {!beneficiary && !bankName && !account && !swish && (
                    <p className="text-neutral-600">
                      Amount due: <span className="font-semibold">{updated.total.toFixed(2)} {updated.currency}</span>
                      {reference ? ` (Ref: ${reference})` : ""}
                    </p>
                  )}
                </div>
              );
            })()}
          </div>

          <div className="flex flex-col items-center rounded-lg border border-neutral-200 bg-white p-2.5">
            {(() => {
              const inv = updated as Record<string, unknown>;
              const ref =
                typeof inv.invoiceNumber === "string" && inv.invoiceNumber.trim()
                  ? inv.invoiceNumber.trim()
                  : typeof inv.id === "string" && inv.id.trim()
                  ? inv.id.trim()
                  : "INVOICE";
              const acct =
                typeof inv.bankAccount === "string" && inv.bankAccount.trim()
                  ? inv.bankAccount.trim()
                  : typeof inv.swishNumber === "string" && inv.swishNumber.trim()
                  ? inv.swishNumber.trim()
                  : "";
              const payload = encodeURIComponent(
                `Invoice:${ref}|Amount:${updated.total.toFixed(2)} ${updated.currency}${acct ? `|PayTo:${acct}` : ""}`
              );
              const qrUrl = `https://api.qrserver.com/v1/create-qr-code/?size=128x128&data=${payload}`;

              return (
                <>
                  <img
                    src={qrUrl}
                    alt={`Payment QR code for ${ref}`}
                    width={128}
                    height={128}
                    className="h-32 w-32 object-contain"
                  />
                  <span className="mt-1 text-[11px] text-neutral-500">Scan to view payment data</span>
                </>
              );
            })()}
          </div>
        </div>
      </div>
    </div>
  );
}