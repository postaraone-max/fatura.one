import { prisma } from '@/lib/prisma/client';
import Link from 'next/link';
export default async function PublicInvoicePage({ params }: { params: Promise<{ token: string }> }) {
  const { token } = await params;
  const inv = await prisma.invoice.findFirst({ where: { OR: [{ publicToken: token }, { id: token }, { invoiceNumber: token }] }, include: { items: true } });
  if (!inv) return <div className='p-8'>Not found. <Link href='/'>Home</Link></div>;
  const updated = await prisma.invoice.update({ where: { id: inv.id }, data: { viewCount: { increment: 1 }, viewedAt: inv.viewedAt ?? new Date(), lastViewedAt: new Date() }, include: { items: true } });
  return <div className='p-8 max-w-2xl mx-auto'><h1 className='text-xl font-bold'>#{updated.invoiceNumber}</h1><p>{updated.customerName} — {updated.total.toFixed(2)} {updated.currency}</p></div>;
}