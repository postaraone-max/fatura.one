import DashboardPage from "@/app/dashboard/page";

interface LocaleDashboardProps {
  params: Promise<{ locale: string }>;
}

export default async function LocalizedDashboardRoute({ params }: LocaleDashboardProps) {
  const { locale } = await params;
  return <DashboardPage initialLocale={locale} />;
}