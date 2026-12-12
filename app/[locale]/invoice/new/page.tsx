import { redirect } from 'next/navigation';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import NewInvoiceFormClient from './NewInvoiceFormClient';

export default async function NewInvoicePage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  const safeLocale = locale || 'en';
  const session = await getServerSession(authOptions);

  if (!session) {
    const callbackUrl = encodeURIComponent(`/${safeLocale}/invoice/new`);
    redirect(`/${safeLocale}/login?callbackUrl=${callbackUrl}`);
  }

  return <NewInvoiceFormClient />;
}