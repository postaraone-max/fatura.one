import { prisma } from '@/lib/prisma/client';
import Link from 'next/link';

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

  return (
    <div className="p-8 max-w-2xl mx-auto space-y-4">
      <div className="flex items-center justify-between">
        <h1 className="text-xl font-bold">#{updated.invoiceNumber}</h1>
        <span className="text-sm uppercase px-2 py-1 rounded bg-neutral-100">{updated.status}</span>
      </div>
      <p className="text-neutral-700">
        {updated.customerName} &mdash; {updated.total.toFixed(2)} {updated.currency}
      </p>
      <ul className="divide-y border rounded">
        {updated.items.map((item) => (
          <li key={item.id} className="p-3 flex justify-between text-sm">
            <span>{item.description} &times; {item.quantity}</span>
            <span>{(item.quantity * item.price).toFixed(2)} {updated.currency}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}