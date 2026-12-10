"use client";

import React, { useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { signIn } from "next-auth/react";

type RegLocale = "en" | "sv" | "ar" | "ku";

const COPY: Record<
  RegLocale,
  {
    title: string;
    nameLabel: string;
    emailLabel: string;
    passwordLabel: string;
    submit: string;
    submitting: string;
    failed: string;
    rtl: boolean;
  }
> = {
  en: {
    title: "Create account — Fatura.one",
    nameLabel: "Name or company",
    emailLabel: "Email",
    passwordLabel: "Password",
    submit: "Create account",
    submitting: "Creating account...",
    failed: "Could not register account.",
    rtl: false,
  },
  sv: {
    title: "Skapa konto — Fatura.one",
    nameLabel: "Namn eller företag",
    emailLabel: "E-post",
    passwordLabel: "Lösenord",
    submit: "Skapa konto",
    submitting: "Skapar konto...",
    failed: "Det gick inte att registrera kontot.",
    rtl: false,
  },
  ar: {
    title: "إنشاء حساب — Fatura.one",
    nameLabel: "الاسم أو الشركة",
    emailLabel: "البريد الإلكتروني",
    passwordLabel: "كلمة المرور",
    submit: "إنشاء حساب",
    submitting: "جاري إنشاء الحساب...",
    failed: "تعذر إنشاء الحساب.",
    rtl: true,
  },
  ku: {
    title: "دروستکردنی هەژمار — Fatura.one",
    nameLabel: "ناو یان کۆمپانیا",
    emailLabel: "ئیمەیڵ",
    passwordLabel: "وشەی نهێنی",
    submit: "دروستکردنی هەژمار",
    submitting: "دروست دەکرێت...",
    failed: "هەژمار دروست نەکرا.",
    rtl: true,
  },
};

function resolveLocale(raw: unknown): RegLocale {
  const val = Array.isArray(raw) ? raw[0] : raw;
  if (val === "sv" || val === "ar" || val === "ku") return val;
  return "en";
}

export default function LocaleRegisterPage() {
  const params = useParams();
  const router = useRouter();
  const locale = resolveLocale(params?.locale);
  const t = COPY[locale];

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [errorMsg, setErrorMsg] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setErrorMsg("");

    try {
      const res = await fetch("/api/auth/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, email, password, locale }),
      });

      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        setErrorMsg(data?.error || t.failed);
        setLoading(false);
        return;
      }

      const loginResult = await signIn("credentials", {
        email,
        password,
        redirect: false,
        callbackUrl: `/${locale}/dashboard`,
      });

      if (loginResult?.ok) {
        router.push(`/${locale}/dashboard`);
      } else {
        router.push(`/${locale}/login`);
      }
    } catch {
      setErrorMsg(t.failed);
      setLoading(false);
    }
  }

  return (
    <main
      dir={t.rtl ? "rtl" : "ltr"}
      className="mx-auto flex min-h-screen max-w-md flex-col justify-center px-4"
    >
      <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
        <h1 className="text-xl font-bold text-slate-900">{t.title}</h1>
        <form onSubmit={handleSubmit} className="mt-4 space-y-4">
          <div>
            <label className="block text-sm font-medium text-slate-700">
              {t.nameLabel}
            </label>
            <input
              type="text"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-700">
              {t.emailLabel}
            </label>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-700">
              {t.passwordLabel}
            </label>
            <input
              type="password"
              required
              minLength={6}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900"
            />
          </div>
          {errorMsg ? <p className="text-sm text-red-600">{errorMsg}</p> : null}
          <button
            type="submit"
            disabled={loading}
            className="w-full rounded-lg bg-slate-900 px-4 py-2 text-sm font-medium text-white hover:bg-slate-800 disabled:opacity-50"
          >
            {loading ? t.submitting : t.submit}
          </button>
        </form>
      </div>
    </main>
  );
}