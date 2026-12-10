"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { signIn } from "next-auth/react";

type LoginLocale = "en" | "sv" | "ar" | "ku";

const COPY: Record<
  LoginLocale,
  {
    title: string;
    emailLabel: string;
    passwordLabel: string;
    submit: string;
    submitting: string;
    invalid: string;
    noAccount: string;
    registerLink: string;
    rtl: boolean;
  }
> = {
  en: {
    title: "Sign in — Fatura.one",
    emailLabel: "Email",
    passwordLabel: "Password",
    submit: "Sign in",
    submitting: "Signing in...",
    invalid: "Invalid email or password.",
    noAccount: "Need an account?",
    registerLink: "Create account",
    rtl: false,
  },
  sv: {
    title: "Logga in — Fatura.one",
    emailLabel: "E-post",
    passwordLabel: "Lösenord",
    submit: "Logga in",
    submitting: "Loggar in...",
    invalid: "Ogiltig e-postadress eller lösenord.",
    noAccount: "Saknar du konto?",
    registerLink: "Skapa konto",
    rtl: false,
  },
  ar: {
    title: "تسجيل الدخول — Fatura.one",
    emailLabel: "البريد الإلكتروني",
    passwordLabel: "كلمة المرور",
    submit: "تسجيل الدخول",
    submitting: "جاري تسجيل الدخول...",
    invalid: "البريد الإلكتروني أو كلمة المرور غير صحيحة.",
    noAccount: "ليس لديك حساب؟",
    registerLink: "إنشاء حساب",
    rtl: true,
  },
  ku: {
    title: "چوونەژوورەوە — Fatura.one",
    emailLabel: "ئیمەیڵ",
    passwordLabel: "وشەی نهێنی",
    submit: "چوونەژوورەوە",
    submitting: "چوونەژوورەوە...",
    invalid: "ئیمەیڵ یان وشەی نهێنی هەڵەیە.",
    noAccount: "هەژمارت نییە؟",
    registerLink: "دروستکردنی هەژمار",
    rtl: true,
  },
};

function resolveLocale(raw: unknown): LoginLocale {
  const val = Array.isArray(raw) ? raw[0] : raw;
  if (val === "sv" || val === "ar" || val === "ku") return val;
  return "en";
}

export default function LocaleLoginPage() {
  const params = useParams();
  const router = useRouter();
  const locale = resolveLocale(params?.locale);
  const t = COPY[locale];

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [errorMsg, setErrorMsg] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setErrorMsg("");

    try {
      const res = await signIn("credentials", {
        email,
        password,
        redirect: false,
        callbackUrl: `/${locale}/dashboard`,
      });

      if (!res || res.error) {
        setErrorMsg(t.invalid);
        setLoading(false);
        return;
      }

      router.push(res.url || `/${locale}/dashboard`);
    } catch {
      setErrorMsg(t.invalid);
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

        <p className="mt-4 text-center text-sm text-slate-600">
          {t.noAccount}{" "}
          <Link
            href={`/${locale}/register`}
            className="font-medium text-slate-900 underline"
          >
            {t.registerLink}
          </Link>
        </p>
      </div>
    </main>
  );
}