Set-StrictMode -Version Latest
$ErrorActionPreference = 'Stop'

$repoRoot = 'C:\fatura-final'
$fontsDir = Join-Path -Path $repoRoot -ChildPath 'public\fonts'
$baseUrl  = 'http://localhost:3000'
$endpoint = "$baseUrl/api/invoices/download"

Write-Output "=== 1. Check public\fonts ==="
if (Test-Path -LiteralPath $fontsDir) {
  $fontFiles = @(Get-ChildItem -LiteralPath $fontsDir -File -ErrorAction SilentlyContinue)
  if ($fontFiles.Count -eq 0) {
    Write-Output "Folder exists ($fontsDir) but contains 0 font files."
  } else {
    foreach ($f in $fontFiles) {
      Write-Output ("Found: {0} ({1} bytes)" -f $f.Name, $f.Length)
    }
  }
} else {
  Write-Output "Folder does NOT exist: $fontsDir"
}

Write-Output ""
Write-Output "=== 2. Test POST /api/invoices/download for ar and ku ==="

$outDir = Join-Path -Path $repoRoot -ChildPath 'tmp-pdf-test'
if (-not (Test-Path -LiteralPath $outDir)) {
  New-Item -ItemType Directory -Path $outDir -Force | Out-Null
}

$localesToTest = @(
  @{
    code         = 'ar'
    invoiceNo    = 'INV-AR-101'
    senderName   = 'شركة الفاتورة'
    customerName = 'عميل تجريبي'
    itemDesc     = 'خدمة استشارية وتطوير'
  },
  @{
    code         = 'ku'
    invoiceNo    = 'INV-KU-101'
    senderName   = 'کۆمپانیای فاتوورا'
    customerName = 'کڕیاری تاقیکردنەوە'
    itemDesc     = 'خزمەتگوزاری ڕاوێژکاری و پەرەپێدان'
  }
)

foreach ($entry in $localesToTest) {
  $payloadObj = @{
    locale            = $entry.code
    invoiceNumber     = $entry.invoiceNo
    date              = '2026-12-14'
    dueDate           = '2027-01-13'
    currency          = 'SEK'
    senderName        = $entry.senderName
    senderVatNumber   = 'SE556000000001'
    senderAddress     = 'Sollentuna, Stockholm'
    senderEmail       = 'info@fatura.one'
    senderPhone       = '+46 70 000 00 00'
    customerName      = $entry.customerName
    customerVatNumber = 'SE556999999901'
    customerAddress   = 'Stockholm, Sweden'
    customerEmail     = 'client@example.com'
    customerPhone     = '+46 70 111 22 33'
    taxRate           = 25
    bankName          = 'SEB'
    bankAccount       = 'SE00 5000 0000 0000 0000 0000'
    bankAccountName   = $entry.senderName
    items             = @(
      @{
        description = $entry.itemDesc
        quantity    = 2
        price       = 1500
      }
    )
  }

  $jsonBody = $payloadObj | ConvertTo-Json -Depth 5
  $outPdf   = Join-Path -Path $outDir -ChildPath ("test-invoice-{0}.pdf" -f $entry.code)

  Write-Output ("Testing locale='{0}' -> {1}" -f $entry.code, $endpoint)
  try {
    $resp = Invoke-WebRequest -Uri $endpoint -Method Post -ContentType 'application/json; charset=utf-8' -Body ([System.Text.Encoding]::UTF8.GetBytes($jsonBody)) -UseBasicParsing
    [System.IO.File]::WriteAllBytes($outPdf, $resp.Content)
    $headerPreview = [System.Text.Encoding]::ASCII.GetString($resp.Content[0..([Math]::Min(7, $resp.Content.Length - 1))])
    Write-Output ("  [OK] HTTP {0} | Saved {1} ({2} bytes) | Header: {3}" -f $resp.StatusCode, $outPdf, $resp.Content.Length, $headerPreview)
  } catch {
    $statusCode = $null
    $respBody = ''
    if ($_.Exception.Response) {
      try { $statusCode = [int]$_.Exception.Response.StatusCode } catch {}
      try {
        $stream = $_.Exception.Response.GetResponseStream()
        if ($stream) {
          $reader = New-Object System.IO.StreamReader($stream)
          $respBody = $reader.ReadToEnd()
          $reader.Close()
        }
      } catch {}
    }
    Write-Output ("  [FAIL] Locale '{0}' | Status: {1} | Message: {2} | Body: {3}" -f $entry.code, $statusCode, $_.Exception.Message, $respBody)
  }
}