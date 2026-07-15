param(
  [Parameter(Mandatory = $true)]
  [string]$EC2Host,

  [Parameter(Mandatory = $true)]
  [string]$KeyPath,

  [string]$WebRoot = "/var/www/apexsports/trivia",
  [string]$ApiRoot = "/opt/apexsports-trivia",
  [string]$Domain = "www.apexsports-llc.com",
  [string]$AppBase = "/trivia/",
  [string]$ApiBase = "/trivia",
  [string]$SocketPath = "/trivia/socket.io"
)

$ErrorActionPreference = "Stop"

if (-not (Test-Path $KeyPath)) {
  throw "SSH key not found at $KeyPath"
}

$repoRoot = Split-Path -Parent $PSScriptRoot
$releaseDir = Join-Path $repoRoot ".deploy\trivia-release"
$webDir = Join-Path $releaseDir "web"
$apiDir = Join-Path $releaseDir "api"
$stagingRoot = "~/trivia-deploy"

function Invoke-RemoteBash {
  param(
    [Parameter(Mandatory = $true)]
    [string]$Command
  )

  $normalized = $Command -replace "`r", ""
  ssh -i $KeyPath $EC2Host "bash -lc '$normalized'"
  if ($LASTEXITCODE -ne 0) {
    throw "Remote command failed with exit code $LASTEXITCODE"
  }
}

Write-Host "Step 1/6: Build deploy bundle" -ForegroundColor Cyan
& (Join-Path $PSScriptRoot "deploy_trivia_bundle.ps1") -Domain $Domain -AppPath $AppBase -ApiPath $ApiBase -SocketPath $SocketPath | Out-Host

Write-Host "Step 2/6: Prepare remote directories" -ForegroundColor Cyan
$mkdirCmd = @"
set -e
mkdir -p $stagingRoot/web $stagingRoot/api
rm -rf $stagingRoot/web/* $stagingRoot/api/*
sudo mkdir -p $WebRoot $ApiRoot
"@
Invoke-RemoteBash -Command $mkdirCmd

Write-Host "Step 3/6: Upload frontend and backend" -ForegroundColor Cyan
scp -i $KeyPath -r "$webDir/*" "${EC2Host}:$stagingRoot/web/"
if ($LASTEXITCODE -ne 0) {
  throw "Frontend upload failed with exit code $LASTEXITCODE"
}
scp -i $KeyPath -r "$apiDir/*" "${EC2Host}:$stagingRoot/api/"
if ($LASTEXITCODE -ne 0) {
  throw "Backend upload failed with exit code $LASTEXITCODE"
}

Write-Host "Step 4/6: Install/update app files on server" -ForegroundColor Cyan
$deployCmd = @"
set -e
set -o pipefail
sudo rm -rf $WebRoot/*
sudo cp -r $stagingRoot/web/* $WebRoot/
sudo chown -R www-data:www-data $WebRoot

sudo rm -rf $ApiRoot/*
sudo cp -r $stagingRoot/api/* $ApiRoot/
sudo chown -R www-data:www-data $ApiRoot

cd $ApiRoot
sudo mkdir -p $ApiRoot/.npm-cache
sudo chown -R www-data:www-data $ApiRoot/.npm-cache
if command -v npm >/dev/null 2>&1; then
  sudo -u www-data env HOME=$ApiRoot npm_config_cache=$ApiRoot/.npm-cache npm install --omit=dev
elif [ -x /usr/bin/npm ]; then
  sudo -u www-data env HOME=$ApiRoot npm_config_cache=$ApiRoot/.npm-cache /usr/bin/npm install --omit=dev
else
  echo "npm not found on server PATH. Install Node.js/npm and re-run deploy." >&2
  exit 1
fi

if command -v npx >/dev/null 2>&1; then
  sudo -u www-data env HOME=$ApiRoot npx prisma generate
elif [ -x /usr/bin/npx ]; then
  sudo -u www-data env HOME=$ApiRoot /usr/bin/npx prisma generate
else
  echo "npx not found on server PATH. Install Node.js/npm and re-run deploy." >&2
  exit 1
fi
"@
Invoke-RemoteBash -Command $deployCmd

Write-Host "Step 5/6: Install systemd service" -ForegroundColor Cyan
$servicePath = Join-Path $PSScriptRoot "trivia-api.service"
scp -i $KeyPath $servicePath "${EC2Host}:/tmp/trivia-api.service"
if ($LASTEXITCODE -ne 0) {
  throw "Systemd service upload failed with exit code $LASTEXITCODE"
}
$serviceCmd = @"
set -e
sudo mv /tmp/trivia-api.service /etc/systemd/system/trivia-api.service
sudo systemctl daemon-reload
sudo systemctl enable trivia-api.service
sudo systemctl restart trivia-api.service
"@
Invoke-RemoteBash -Command $serviceCmd

Write-Host "Step 6/6: Upload Nginx trivia snippet" -ForegroundColor Cyan
$nginxPath = Join-Path $PSScriptRoot "nginx_trivia.conf"
scp -i $KeyPath $nginxPath "${EC2Host}:/tmp/nginx_trivia.conf"
if ($LASTEXITCODE -ne 0) {
  throw "Nginx snippet upload failed with exit code $LASTEXITCODE"
}
$nginxCmd = @"
set -e
sudo mkdir -p /etc/nginx/snippets
sudo cp /tmp/nginx_trivia.conf /etc/nginx/snippets/trivia-path.conf
"@
Invoke-RemoteBash -Command $nginxCmd

Write-Host "AWS deployment completed." -ForegroundColor Green
Write-Host "Verify: https://$Domain$AppBase" -ForegroundColor Green
Write-Host "Next step on server: include /etc/nginx/snippets/trivia-path.conf inside your existing apexsports server block, then run nginx -t and reload nginx." -ForegroundColor Yellow
