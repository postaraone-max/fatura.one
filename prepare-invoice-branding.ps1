Set-StrictMode -Version Latest
$ErrorActionPreference = "Stop"

$utf8NoBom = [System.Text.UTF8Encoding]::new($false)
$root = "C:\fatura-final"
$libDir = Join-Path -Path $root -ChildPath "lib"
$outFile = Join-Path -Path $libDir -ChildPath "invoice-branding.ts"

if (-not (Test-Path -LiteralPath $libDir)) {
    New-Item -ItemType Directory -Path $libDir -Force | Out-Null
}

$tsSource = @"
export type InvoiceBrandingLocale = "en" | "sv" | "ar" | "ku";

export interface InvoiceBrandingInput {
  plan?: string | null;
  status?: string | null;
  locale?: string | null;
}

const BRANDING_TEXT: Record<InvoiceBrandingLocale, string> = {
  en: "Generated with fatura.one",
  sv: "Skapad med fatura.one",
  ar: "تم الإنشاء عبر fatura.one",
  ku: "بەرهەمهێنراوە لە ڕێگەی fatura.one",
};

function normalizeBrandingLocale(raw?: string | null): InvoiceBrandingLocale {
  const value = (raw || "en").toLowerCase().trim();
  if (value === "sv" || value === "ar" || value === "ku" || value === "en") {
    return value;
  }
  return "en";
}

export function shouldShowFreeInvoiceBranding(input: InvoiceBrandingInput): boolean {
  const normalizedPlan = (input.plan || "free").toLowerCase().trim();
  const normalizedStatus = (input.status || "DRAFT").toUpperCase().trim();
  return normalizedPlan !== "pro" && normalizedPlan !== "business" && normalizedStatus !== "PAID";
}

export function getFreeInvoiceBrandingText(locale?: string | null): string {
  return BRANDING_TEXT[normalizeBrandingLocale(locale)];
}
"@

[System.IO.File]::WriteAllText($outFile, $tsSource, $utf8NoBom)
Write-Host "Created UTF-8 without BOM file: $outFile" -ForegroundColor Green

$downloadRoute = Join-Path -Path $root -ChildPath "app\api\invoices\download\route.ts"
if (Test-Path -LiteralPath $downloadRoute) {
    $lines = [System.IO.File]::ReadAllText($downloadRoute, $utf8NoBom) -split "`r?`n"
    Write-Host "`n--- app\api\invoices\download\route.ts (lines 145 to end) ---" -ForegroundColor Cyan
    $startIdx = [Math]::Min(144, [Math]::Max(0, $lines.Count - 1))
    for ($i = $startIdx; $i -lt $lines.Count; $i++) {
        Write-Host ("{0,4}: {1}" -f ($i + 1), $lines[$i])
    }
}