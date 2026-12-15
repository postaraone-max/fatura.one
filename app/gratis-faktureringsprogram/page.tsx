import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "Gratis faktureringsprogram — Skapa PDF-fakturor direkt | fatura.one",
  description:
    "Skapa och skicka professionella PDF-fakturor gratis direkt i webbläsaren. Börja utan kreditkort eller tidsbegränsad provperiod. Stöd för QR-betalkod, offline-läge och fyra språk (svenska, engelska, arabiska, kurdiska).",
  alternates: {
    canonical: "https://www.fatura.one/gratis-faktureringsprogram",
  },
  openGraph: {
    title: "Gratis faktureringsprogram — Skapa PDF-fakturor gratis | fatura.one",
    description:
      "Börja utan kreditkort eller tidsbegränsad provperiod. Stöd för QR-betalkod, offline-läge och fyra språk (svenska, engelska, arabiska, kurdiska).",
    url: "https://www.fatura.one/gratis-faktureringsprogram",
    siteName: "fatura.one",
    locale: "sv_SE",
    type: "website",
  },
};

export default function GratisFaktureringsprogramPage() {
  return (
    <main className="min-h-screen bg-slate-950 text-slate-100">
      <section className="mx-auto max-w-5xl px-6 py-20">
        <div className="inline-flex items-center rounded-full border border-emerald-500/30 bg-emerald-500/10 px-3.5 py-1 text-xs font-medium text-emerald-300">
          Gratis att börja ($0) • Ingen tidsbegränsad provperiod
        </div>

        <h1 className="mt-6 text-4xl font-bold tracking-tight text-white sm:text-5xl">
          Skapa och skicka professionella PDF-fakturor gratis — direkt i webbläsaren.
        </h1>

        <p className="mt-6 max-w-3xl text-lg leading-relaxed text-slate-300">
          Börja utan kreditkort eller tidsbegränsad provperiod. Stöd för QR-betalkod,
          offline-läge och fyra språk (svenska, engelska, arabiska, kurdiska).
        </p>

        <div className="mt-8 flex flex-wrap gap-4">
          <Link
            href="/invoice/new"
            className="rounded-lg bg-emerald-500 px-6 py-3.5 text-sm font-semibold text-slate-950 transition hover:bg-emerald-400"
          >
            Skapa gratis PDF-faktura nu
          </Link>
          <Link
            href="/pricing"
            className="rounded-lg border border-slate-700 bg-slate-900 px-6 py-3.5 text-sm font-semibold text-slate-200 transition hover:border-slate-500"
          >
            Se planer ($0 Free / $19 Pro / $49 Business)
          </Link>
        </div>

        <div className="mt-16 grid gap-6 md:grid-cols-3">
          <div className="rounded-xl border border-slate-800 bg-slate-900/70 p-6">
            <h2 className="text-lg font-semibold text-white">QR-betalkod &amp; direkt PDF</h2>
            <p className="mt-2 text-sm leading-relaxed text-slate-300">
              Generera tydliga PDF-fakturor med QR-betalkod och ladda ner direkt utan tidsbegränsad provperiod.
            </p>
          </div>

          <div className="rounded-xl border border-slate-800 bg-slate-900/70 p-6">
            <h2 className="text-lg font-semibold text-white">Offline-läge &amp; 4 språk</h2>
            <p className="mt-2 text-sm leading-relaxed text-slate-300">
              Arbeta smidigt offline och skapa fakturor på svenska, engelska, arabiska och kurdiska.
            </p>
          </div>

          <div className="rounded-xl border border-slate-800 bg-slate-900/70 p-6">
            <h2 className="text-lg font-semibold text-white">Egen logotyp i Business</h2>
            <p className="mt-2 text-sm leading-relaxed text-slate-300">
              Gratisplanen ($0) visar diskret fatura.one-märkning på obetalda fakturor. Uppgradera till Pro ($19/mån) eller Business ($49/mån) för att lägga till din egen företagslogotyp.
            </p>
          </div>
        </div>
      </section>
    </main>
  );
}