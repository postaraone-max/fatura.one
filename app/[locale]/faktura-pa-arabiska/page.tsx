import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "Skapa faktura på arabiska gratis (PDF & moms) | Fatura.one",
  description:
    "Skapa professionella fakturor på arabiska och svenska på sekunder. Automatisk momsberäkning (25%, 12%, 6%, 0%), PDF-nedladdning och inget kreditkort krävs för att börja.",
  alternates: {
    canonical: "https://www.fatura.one/sv/faktura-pa-arabiska",
    languages: {
      sv: "https://www.fatura.one/sv/faktura-pa-arabiska",
      ar: "https://www.fatura.one/ar",
      en: "https://www.fatura.one/en",
      ku: "https://www.fatura.one/ku",
    },
  },
};

export default function FakturaPaArabiskaPage() {
  return (
    <main className="mx-auto max-w-4xl px-6 py-16 text-slate-900">
      <p className="mb-3 text-sm font-semibold uppercase tracking-wide text-blue-700">
        Faktura på arabiska &amp; svenska
      </p>
      <h1 className="mb-6 text-4xl font-bold tracking-tight">
        Skapa faktura på arabiska gratis – redo för PDF och svensk moms
      </h1>
      <p className="mb-8 text-lg text-slate-600">
        Behöver du skicka en tydlig faktura på arabiska (RTL) från ett svenskt företag eller till
        arabisktalande kunder? Med Fatura.one skapar du kompletta B2B-fakturor direkt i webbläsaren
        med automatisk momsberäkning, fakturanummer och omedelbar PDF-nedladdning – utan kreditkort.
      </p>

      <div className="mb-12 flex flex-wrap gap-4">
        <Link
          href="/ar"
          className="rounded-lg bg-blue-700 px-6 py-3 text-sm font-semibold text-white hover:bg-blue-800"
        >
          Skapa faktura på arabiska nu
        </Link>
        <Link
          href="/sv"
          className="rounded-lg border border-slate-300 px-6 py-3 text-sm font-semibold text-slate-800 hover:bg-slate-50"
        >
          Öppna på svenska
        </Link>
      </div>

      <section className="mb-12">
        <h2 className="mb-4 text-2xl font-semibold">Så fungerar det i 3 enkla steg</h2>
        <ol className="list-decimal space-y-3 pl-6 text-slate-700">
          <li>
            <strong>Fyll i företag och kund:</strong> Ange ditt företagsnamn, organisationsnummer,
            momsregistreringsnummer och kundens uppgifter.
          </li>
          <li>
            <strong>Lägg till rader och momssats:</strong> Välj 25%, 12%, 6% eller 0% moms – totalen
            räknas ut automatiskt.
          </li>
          <li>
            <strong>Ladda ner som PDF eller dela:</strong> Exportera en färdig PDF direkt eller
            dela länken via WhatsApp och e-post.
          </li>
        </ol>
      </section>

      <section className="space-y-6 rounded-xl border border-slate-200 bg-slate-50 p-6">
        <h2 className="text-2xl font-semibold">Vanliga frågor</h2>
        <div>
          <h3 className="font-semibold">Kan man skicka faktura på arabiska i Sverige?</h3>
          <p className="mt-1 text-slate-700">
            Ja. Det viktiga enligt svenska faktureringsregler är att obligatoriska uppgifter som
            fakturanummer, datum, säljarens och köparens uppgifter, specifikation och moms tydligt
            framgår.
          </p>
        </div>
        <div>
          <h3 className="font-semibold">Kostar det något att skapa fakturor på arabiska?</h3>
          <p className="mt-1 text-slate-700">
            Du kan komma igång gratis utan kreditkort. Vill du ladda upp din egen företagslogotyp på
            PDF-fakturor finns det i Business-planen.
          </p>
        </div>
      </section>
    </main>
  );
}