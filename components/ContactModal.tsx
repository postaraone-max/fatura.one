"use client";

import React, { useState } from "react";

type ContactLocale = "en" | "sv" | "ar" | "ku";

const COPY: Record<
  ContactLocale,
  {
    button: string;
    title: string;
    subtitle: string;
    emailLabel: string;
    emailPlaceholder: string;
    messageLabel: string;
    messagePlaceholder: string;
    send: string;
    sending: string;
    sent: string;
    error: string;
    close: string;
    dir: "ltr" | "rtl";
  }
> = {
  en: {
    button: "Contact Support",
    title: "Contact Fatura.one",
    subtitle: "Send us a message and we will reply to your email.",
    emailLabel: "Your Email",
    emailPlaceholder: "you@company.com",
    messageLabel: "Message",
    messagePlaceholder: "How can we help?",
    send: "Send Message",
    sending: "Sending...",
    sent: "Message sent. We will reply shortly.",
    error: "Could not send message. Please try again.",
    close: "Close",
    dir: "ltr",
  },
  sv: {
    button: "Kontakta support",
    title: "Kontakta Fatura.one",
    subtitle: "Skicka ett meddelande så svarar vi till din e-post.",
    emailLabel: "Din e-post",
    emailPlaceholder: "du@foretag.se",
    messageLabel: "Meddelande",
    messagePlaceholder: "Hur kan vi hjälpa dig?",
    send: "Skicka meddelande",
    sending: "Skickar...",
    sent: "Meddelandet är skickat. Vi återkommer snart.",
    error: "Kunde inte skicka meddelandet. Försök igen.",
    close: "Stäng",
    dir: "ltr",
  },
  ar: {
    button: "تواصل مع الدعم",
    title: "تواصل مع Fatura.one",
    subtitle: "أرسل لنا رسالة وسنرد على بريدك الإلكتروني.",
    emailLabel: "بريدك الإلكتروني",
    emailPlaceholder: "you@company.com",
    messageLabel: "الرسالة",
    messagePlaceholder: "كيف يمكننا مساعدتك؟",
    send: "إرسال الرسالة",
    sending: "جاري الإرسال...",
    sent: "تم إرسال الرسالة. سنرد عليك قريباً.",
    error: "تعذر إرسال الرسالة. يرجى المحاولة مرة أخرى.",
    close: "إغلاق",
    dir: "rtl",
  },
  ku: {
    button: "پەیوەندی بە پشتگیری",
    title: "پەیوەندی بە Fatura.one",
    subtitle: "نامەیەکمان بۆ بنێرە و وەڵامت دەدەینەوە بۆ ئیمەیڵەکەت.",
    emailLabel: "ئیمەیڵەکەت",
    emailPlaceholder: "you@company.com",
    messageLabel: "نامە",
    messagePlaceholder: "چۆن دەتوانین یارمەتیت بدەین؟",
    send: "ناردنی نامە",
    sending: "دەنێردرێت...",
    sent: "نامەکە نێردرا. بە زوویی وەڵامت دەدەینەوە.",
    error: "ناردنی نامە سەرکەوتوو نەبوو. تکایە دووبارە هەوڵ بدەرەوە.",
    close: "داخستن",
    dir: "rtl",
  },
};

export default function ContactModal({ locale = "en" }: { locale?: string }) {
  const [open, setOpen] = useState(false);
  const [status, setStatus] = useState<"idle" | "sending" | "sent" | "error">("idle");

  const key: ContactLocale =
    locale === "sv" || locale === "ar" || locale === "ku" ? locale : "en";
  const t = COPY[key];

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setStatus("sending");

    const form = e.currentTarget;
    const formData = new FormData(form);
    formData.append("access_key", process.env.NEXT_PUBLIC_WEB3FORMS_KEY || "");
    formData.append("subject", "New message from Fatura.one");

    try {
      const res = await fetch("https://api.web3forms.com/submit", {
        method: "POST",
        body: formData,
      });
      const data = await res.json();
      if (data.success) {
        setStatus("sent");
        form.reset();
      } else {
        setStatus("error");
      }
    } catch {
      setStatus("error");
    }
  }

  return (
    <>
      <button
        type="button"
        onClick={() => {
          setStatus("idle");
          setOpen(true);
        }}
        className="inline-flex items-center gap-1.5 font-medium underline underline-offset-4 hover:opacity-80"
      >
        {t.button}
      </button>

      {open && (
        <div
          dir={t.dir}
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4"
          onClick={() => setOpen(false)}
        >
          <div
            className="w-full max-w-md rounded-xl border border-slate-200 bg-white p-6 text-slate-900 shadow-xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-4">
              <div>
                <h3 className="text-lg font-semibold">{t.title}</h3>
                <p className="mt-1 text-sm text-slate-600">{t.subtitle}</p>
              </div>
              <button
                type="button"
                onClick={() => setOpen(false)}
                aria-label={t.close}
                className="rounded-md px-2 py-1 text-sm text-slate-500 hover:bg-slate-100 hover:text-slate-900"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleSubmit} className="mt-4 space-y-3 text-start">
              <input type="checkbox" name="botcheck" className="hidden" tabIndex={-1} autoComplete="off" />

              <div>
                <label className="block text-xs font-medium text-slate-700">{t.emailLabel}</label>
                <input
                  type="email"
                  name="email"
                  required
                  placeholder={t.emailPlaceholder}
                  className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900 focus:border-slate-900 focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-700">{t.messageLabel}</label>
                <textarea
                  name="message"
                  required
                  rows={3}
                  placeholder={t.messagePlaceholder}
                  className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900 focus:border-slate-900 focus:outline-none"
                />
              </div>

              <button
                type="submit"
                disabled={status === "sending"}
                className="w-full rounded-lg bg-slate-900 px-4 py-2 text-sm font-medium text-white hover:bg-slate-800 disabled:opacity-50"
              >
                {status === "sending" ? t.sending : t.send}
              </button>

              {status === "sent" && (
                <p className="text-xs font-medium text-emerald-600">{t.sent}</p>
              )}
              {status === "error" && (
                <p className="text-xs font-medium text-red-600">{t.error}</p>
              )}
            </form>
          </div>
        </div>
      )}
    </>
  );
}