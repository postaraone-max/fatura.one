"use client";

import LocaleHeader from "@/components/LocaleHeader";
import OfflineStatusBanner from "@/components/OfflineStatusBanner";
import { OfflineIndicator } from "@/src/components/OfflineIndicator";
import { UserNav } from "@/src/components/UserNav";

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900">
      <LocaleHeader />
                <div className="flex items-center gap-3">
            <OfflineIndicator />
            <UserNav />
          </div>
<main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
        <OfflineStatusBanner />
        {children}
      </main>
    </div>
  );
}
