param(
  [string]$PublicToken = "2d973197-75b1-4ceb-a8a6-cab868c5f19d",
  [string]$CommitMessage = "Deploy Fatura.one after verified local build"
)

Set-Location -LiteralPath "C:\fatura-final"

# 1. Run local production build gate first
npm run vercel-build
if ($LASTEXITCODE -ne 0) {
  Write-Host "Build failed (exit code $LASTEXITCODE). Stopping before git push and Vercel deploy." -ForegroundColor Red
  return
}

# 2. Commit and push to main
git add -A
$hasChanges = git status --porcelain
if ($hasChanges) {
  git commit -m $CommitMessage
  if ($LASTEXITCODE -ne 0) {
    Write-Host "git commit failed. Stopping deploy." -ForegroundColor Red
    return
  }
}

git push origin main
if ($LASTEXITCODE -ne 0) {
  Write-Host "git push failed. Stopping Vercel deploy." -ForegroundColor Red
  return
}

# 3. Deploy to Vercel production
npx vercel --prod --yes
if ($LASTEXITCODE -ne 0) {
  Write-Host "Vercel production deployment failed." -ForegroundColor Red
  return
}

# 4. Verify live https://www.fatura.one response
try {
  $homeResp = Invoke-WebRequest -Uri "https://www.fatura.one" -UseBasicParsing -TimeoutSec 20
  Write-Host "Live check passed: https://www.fatura.one returned HTTP $($homeResp.StatusCode)" -ForegroundColor Green
} catch {
  Write-Host ("Live check failed for https://www.fatura.one: " + $_.Exception.Message) -ForegroundColor Red
  return
}

# 5. Verify live /i/[token] public invoice URL
$publicUrl = "https://www.fatura.one/i/$PublicToken"
try {
  $invResp = Invoke-WebRequest -Uri $publicUrl -UseBasicParsing -TimeoutSec 20
  $html = [string]$invResp.Content
  if ($invResp.StatusCode -ne 200 -or [string]::IsNullOrWhiteSpace($html) -or $html -match '>\s*Not found\.\s*<') {
    Write-Host "Public invoice check failed for ${publicUrl} (HTTP $($invResp.StatusCode) or Not found rendered)." -ForegroundColor Red
    return
  }
  Write-Host "Public invoice check passed: ${publicUrl} returned HTTP $($invResp.StatusCode) ($($html.Length) chars)" -ForegroundColor Green
} catch {
  Write-Host ("Public invoice check failed for " + $publicUrl + ": " + $_.Exception.Message) -ForegroundColor Red
  return
}

# 6. Mirror latest backup from C:\fatura-backups to E:\fatura-backups
$latest = Get-ChildItem -Path "C:\fatura-backups" -Directory -ErrorAction SilentlyContinue |
  Sort-Object LastWriteTime -Descending |
  Select-Object -First 1

if ($latest -and (Test-Path "E:\")) {
  $destDir = Join-Path "E:\fatura-backups" $latest.Name
  New-Item -Path "E:\fatura-backups" -ItemType Directory -Force | Out-Null
  robocopy $latest.FullName $destDir /E /NFL /NDL /NJH /NJS /NC /NS | Out-Null
  Write-Host "Mirrored backup $($latest.Name) to E:\fatura-backups" -ForegroundColor Green
}