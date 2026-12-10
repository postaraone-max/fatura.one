"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import LanguageSwitcher from "@/components/LanguageSwitcher";
import { useLanguage } from "@/context/LanguageContext";

export default function Navbar() {
  const [isOpen, setIsOpen] = useState(false);
  const [user, setUser] = useState<{ name?: string; email?: string } | null>(null);
  const pathname = usePathname();
  const router = useRouter();
  const { locale, t } = useLanguage();

  useEffect(() => {
    try {
      const stored =
        localStorage.getItem("user") ||
        localStorage.getItem("fatura_user") ||
        localStorage.getItem("auth_user");
      if (stored) {
        try {
          const parsed = JSON.parse(stored);
          if (parsed && typeof parsed === "object") {
            setUser(parsed);
            return;
          }
        } catch {
          setUser({ email: stored });
          return;
        }
      }
      setUser(null);
    } catch {
      setUser(null);
    }
  }, []);

  const handleLogout = async () => {
    try {
      await fetch("/api/auth/signout", { method: "POST", credentials: "include" }).catch(() => null);
      await fetch("/api/auth/logout", { method: "POST", credentials: "include" }).catch(() => null);
    } finally {
      try {
        localStorage.removeItem("user");
        localStorage.removeItem("fatura_user");
        localStorage.removeItem("auth_user");
        localStorage.removeItem("token");
      } catch {
        // ignore storage errors
      }
      setUser(null);
      router.push(`/${locale}/login`);
    }
  };

  const isLoggedIn = Boolean(user);

  const publicLinks = [
    { href: `/${locale}`, label: t("home") || "Home" },
    { href: "/pricing", label: t("pricing") || "Pricing" },
  ];

  const authLinks = [
    { href: `/${locale}`, label: t("dashboard") || "Dashboard" },
    { href: `/${locale}/invoices`, label: t("invoices") || "Invoices" },
    { href: `/${locale}/invoice/new`, label: t("create_invoice") || "Create Invoice" },
  ];

  const links = isLoggedIn ? authLinks : publicLinks;
  const displayName = user?.name || user?.email || "";

  return (
    <nav className="bg-white dark:bg-gray-900 border-b border-gray-200 dark:border-gray-800 shadow-sm sticky top-0 z-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-16">
          <div className="flex items-center gap-8">
            <Link href={`/${locale}`} className="flex items-center gap-2.5">
              <span className="w-9 h-9 rounded-lg bg-blue-600 text-white font-bold flex items-center justify-center text-lg">
                F
              </span>
              <span className="text-xl font-bold text-slate-900 dark:text-white tracking-tight">
                Fatura.one
              </span>
            </Link>

            <div className="hidden md:flex items-center gap-6">
              {links.map((link) => {
                const isActive = pathname === link.href;
                return (
                  <Link
                    key={link.href}
                    href={link.href}
                    className={`text-sm font-medium transition-colors ${
                      isActive
                        ? "text-blue-600 dark:text-blue-400 font-semibold"
                        : "text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white"
                    }`}
                  >
                    {link.label}
                  </Link>
                );
              })}
            </div>
          </div>

          <div className="hidden md:flex items-center gap-3">
            <LanguageSwitcher />

            {isLoggedIn ? (
              <>
                {displayName && (
                  <span className="px-3 py-1.5 rounded-full bg-slate-100 dark:bg-slate-800 text-xs font-medium text-slate-700 dark:text-slate-200">
                    {displayName}
                  </span>
                )}
                <button
                  type="button"
                  onClick={handleLogout}
                  className="px-3.5 py-1.5 text-sm font-medium rounded-lg border border-slate-300 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition"
                >
                  {t("logout") || "Logout"}
                </button>
              </>
            ) : (
              <>
                <Link
                  href={`/${locale}/login`}
                  className="px-3.5 py-1.5 text-sm font-medium text-slate-700 dark:text-slate-200 hover:text-blue-600 dark:hover:text-blue-400 transition"
                >
                  {t("login") || "Login"}
                </Link>
                <Link
                  href={`/${locale}/register`}
                  className="px-4 py-2 text-sm font-semibold rounded-lg bg-blue-600 text-white hover:bg-blue-700 shadow-sm transition"
                >
                  {t("sign_up") || "Sign Up"}
                </Link>
              </>
            )}
          </div>

          <div className="flex md:hidden items-center gap-2">
            <LanguageSwitcher />
            <button
              type="button"
              onClick={() => setIsOpen(!isOpen)}
              className="px-2.5 py-1.5 text-sm font-medium rounded-lg border border-slate-300 dark:border-slate-700 text-slate-700 dark:text-slate-200"
            >
              {isOpen ? "✕" : "☰"}
            </button>
          </div>
        </div>

        {isOpen && (
          <div className="md:hidden pb-4 pt-2 border-t border-slate-200 dark:border-slate-800 flex flex-col gap-3">
            {links.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                onClick={() => setIsOpen(false)}
                className={`text-sm font-medium ${
                  pathname === link.href
                    ? "text-blue-600 font-semibold"
                    : "text-slate-600 dark:text-slate-300 hover:text-slate-900"
                }`}
              >
                {link.label}
              </Link>
            ))}

            <div className="pt-2 border-t border-slate-100 dark:border-slate-800 flex flex-col gap-2">
              {isLoggedIn ? (
                <>
                  {displayName && (
                    <span className="text-xs text-slate-500">
                      {displayName}
                    </span>
                  )}
                  <button
                    type="button"
                    onClick={handleLogout}
                    className="w-full text-left px-3 py-1.5 text-sm font-medium rounded-lg bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200"
                  >
                    {t("logout") || "Logout"}
                  </button>
                </>
              ) : (
                <div className="flex items-center gap-2 pt-1">
                  <Link
                    href={`/${locale}/login`}
                    onClick={() => setIsOpen(false)}
                    className="flex-1 text-center px-3 py-1.5 text-sm font-medium rounded-lg border border-slate-300 text-slate-700"
                  >
                    {t("login") || "Login"}
                  </Link>
                  <Link
                    href={`/${locale}/register`}
                    onClick={() => setIsOpen(false)}
                    className="flex-1 text-center px-3 py-1.5 text-sm font-semibold rounded-lg bg-blue-600 text-white"
                  >
                    {t("sign_up") || "Sign Up"}
                  </Link>
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    </nav>
  );
}
