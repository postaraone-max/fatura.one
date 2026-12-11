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
  const dueDateLabel = updated.dueDate
    ? new Date(updated.dueDate).toLocaleDateString('en-CA')
    : null;
  const isOverdue = Boolean(
    updated.dueDate &&
      updated.status.toLowerCase() !== 'paid' &&
      new Date(updated.dueDate).getTime() < Date.now()
  );

  const shareUrl = `https://www.fatura.one/i/${encodeURIComponent(token)}`;
  const duePart = dueDateLabel ? ` - Due: ${dueDateLabel}` : '';
  const whatsappText = encodeURIComponent(
    `Invoice #${updated.invoiceNumber} (${updated.total.toFixed(2)} ${updated.currency})${duePart}\n${shareUrl}`
  );
  const whatsappHref = `https://wa.me/?text=${whatsappText}`;

  return (
    <div className="p-6 sm:p-10 max-w-2xl mx-auto space-y-6 print:p-0">
      <div className="flex flex-wrap items-start justify-between gap-4 border-b pb-4">
        <div>
          <h1 className="text-2xl font-bold">Invoice #{updated.invoiceNumber}</h1>
          <p className="text-sm text-neutral-600 mt-1">Billed to: {updated.customerName}</p>
          <p className="text-sm text-neutral-600">Issued: {issuedDateLabel}</p>
          {dueDateLabel && (
            <p className={`text-sm ${isOverdue ? 'text-red-600 font-medium' : 'text-neutral-600'}`}>
              Due date: {dueDateLabel}{isOverdue ? ' (Overdue)' : ''}
            </p>
          )}
        </div>
        <div className="flex flex-col items-end gap-2">
          <span
            className={`text-xs font-semibold uppercase tracking-wide px-2.5 py-1 rounded ${
              isOverdue ? 'bg-red-100 text-red-800' : 'bg-neutral-100'
            }`}
          >
            {isOverdue ? 'OVERDUE' : updated.status}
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
    </div>
  );
}