param(
  [string]$Domain = "www.apexsports-llc.com",
  [string]$AppPath = "/trivia/",
  [string]$ApiPath = "/trivia",
  [string]$SocketPath = "/trivia/socket.io",
  [string]$OutputDir = ".deploy"
)

$ErrorActionPreference = "Stop"

$repoRoot = Split-Path -Parent $PSScriptRoot
$releaseDir = Join-Path $repoRoot $OutputDir
$bundleDir = Join-Path $releaseDir "trivia-release"
$webDir = Join-Path $bundleDir "web"
$apiDir = Join-Path $bundleDir "api"

Write-Host "Preparing trivia deploy bundle..." -ForegroundColor Cyan

if (Test-Path $bundleDir) {
  Remove-Item -Recurse -Force $bundleDir
}

New-Item -ItemType Directory -Path $webDir -Force | Out-Null
New-Item -ItemType Directory -Path $apiDir -Force | Out-Null

Push-Location (Join-Path $repoRoot "client")

$env:VITE_PUBLIC_BASE = $AppPath
$env:VITE_API_URL = $ApiPath
$env:VITE_SOCKET_PATH = $SocketPath

Write-Host "Building client with Vite base path $AppPath" -ForegroundColor Yellow
npm run build

Copy-Item -Recurse -Force (Join-Path (Get-Location) "dist\*") $webDir

Pop-Location

Push-Location (Join-Path $repoRoot "server")

Write-Host "Installing server production dependencies" -ForegroundColor Yellow
npm install --omit=dev

Copy-Item -Recurse -Force ".\src" $apiDir
Copy-Item -Recurse -Force ".\prisma" $apiDir
Copy-Item -Force ".\package.json" $apiDir
if (Test-Path ".\package-lock.json") {
  Copy-Item -Force ".\package-lock.json" $apiDir
}
if (Test-Path ".\.env") {
  Copy-Item -Force ".\.env" (Join-Path $apiDir ".env")
}

Pop-Location

$manifest = @{
  domain = $Domain
  appPath = $AppPath
  apiPath = "$ApiPath/api"
  socketPath = $SocketPath
  generatedAtUtc = (Get-Date).ToUniversalTime().ToString("o")
} | ConvertTo-Json -Depth 4

Set-Content -Path (Join-Path $bundleDir "manifest.json") -Value $manifest -Encoding utf8

Write-Host "Deploy bundle ready:" -ForegroundColor Green
Write-Host $bundleDir -ForegroundColor Green
Write-Host "Web assets: $webDir"
Write-Host "API assets: $apiDir"
