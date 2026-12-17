import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "Skapa faktura på kurdiska (sorani) gratis | Fatura.one",
  description:
    "Skapa professionella fakturor på kurdiska (sorani) och svenska direkt i webbläsaren. Automatisk momsberäkning (25%, 12%, 6%, 0%) och snabb PDF-nedladdning.",
  alternates: {
    canonical: "https://www.fatura.one/sv/faktura-pa-kurdiska",
    languages: {
      sv: "https://www.fatura.one/sv/faktura-pa-kurdiska",
      ku: "https://www.fatura.one/ku",
      en: "https://www.fatura.one/en",
      ar: "https://www.fatura.one/ar",
    },
  },
};

export default function FakturaPaKurdiskaPage() {
  return (
    <main className="mx-auto max-w-4xl px-6 py-16 text-slate-900">
      <p className="mb-3 text-sm font-semibold uppercase tracking-wide text-blue-700">
        Faktura på kurdiska (sorani) &amp; svenska
      </p>
      <h1 className="mb-6 text-4xl font-bold tracking-tight">
        Skapa faktura på kurdiska gratis – med PDF och svensk moms
      </h1>
      <p className="mb-8 text-lg text-slate-600">
        Vill du skapa och skicka fakturor på kurdiska (sorani) till kunder i Sverige eller
        utomlands? Fatura.one gör det enkelt att skapa tydliga fakturor direkt i webbläsaren med
        stöd för höger-till-vänster (RTL), automatisk momsberäkning och snabb PDF-nedladdning.
      </p>

      <div className="mb-12 flex flex-wrap gap-4">
        <Link
          href="/ku"
          className="rounded-lg bg-blue-700 px-6 py-3 text-sm font-semibold text-white hover:bg-blue-800"
        >
          Skapa faktura på kurdiska nu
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
            <strong>Ange dina uppgifter:</strong> Fyll i företagsnamn, org.nr/momsnummer och
            mottagarens uppgifter.
          </li>
          <li>
            <strong>Lägg till tjänster eller produkter:</strong> Välj rätt momssats (25%, 12%, 6%
            eller 0%) så räknas allt ut automatiskt.
          </li>
          <li>
            <strong>Ladda ner PDF:</strong> Spara din faktura som PDF eller dela den direkt med
            kunden via WhatsApp eller e-post.
          </li>
        </ol>
      </section>

      <section className="space-y-6 rounded-xl border border-slate-200 bg-slate-50 p-6">
        <h2 className="text-2xl font-semibold">Vanliga frågor</h2>
        <div>
          <h3 className="font-semibold">Fungerar Fatura.one både på svenska och kurdiska?</h3>
          <p className="mt-1 text-slate-700">
            Ja, du kan växla mellan svenska, kurdiska (sorani), arabiska och engelska när du skapar
            och delar dina fakturor.
          </p>
        </div>
        <div>
          <h3 className="font-semibold">Kan jag lägga in min egen företagslogotyp?</h3>
          <p className="mt-1 text-slate-700">
            Ja, med Business-planen kan du ladda upp din företagslogotyp så att den visas direkt på
            dina PDF-fakturor.
          </p>
        </div>
      </section>
    </main>
  );
}