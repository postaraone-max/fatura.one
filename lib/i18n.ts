export type Lang = "sv" | "en";

export const DICT = {
  // Common
  back: { sv: "Tillbaka", en: "Back" },
  content: { sv: "Inneh�ll", en: "Content" },
  status: { sv: "Status:", en: "Status:" },
  created: { sv: "Skapad:", en: "Created:" },

  // Decisions (actions)
  submitForApproval: { sv: "Skicka f�r godk�nnande", en: "Submit for approval" },
  approve: { sv: "Godk�nn", en: "Approve" },
  lockDecision: { sv: "L�s beslut", en: "Lock decision" },
  working: { sv: "Arbetar...", en: "Working..." },
  somethingWentWrong: { sv: "N�got gick fel.", en: "Something went wrong." },

  // Generic errors
  notFound: { sv: "Hittades inte.", en: "Not found." },
} as const;

export type I18nKey = keyof typeof DICT;

export function t(lang: Lang, key: I18nKey): string {
  return DICT[key][lang];
}

export function normalizeLang(input: unknown): Lang {
  return input === "sv" ? "sv" : "en";
}
