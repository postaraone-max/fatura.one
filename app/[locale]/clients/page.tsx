import { redirect } from 'next/navigation';

export default function LocaleClientsRedirect() {
  redirect('/dashboard/clients');
}