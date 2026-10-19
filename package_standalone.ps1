$frontendDir = "c:\LMS Community Learning Ecosystem\LMS-Enterprise\lms-frontend"
$standaloneDir = "$frontendDir\.next\standalone"

# 1. Copy static to standalone/.next/static
$destStatic = "$standaloneDir\.next\static"
if (Test-Path $destStatic) { Remove-Item -Recurse -Force $destStatic }
Copy-Item -Recurse -Force "$frontendDir\.next\static" $destStatic
Write-Host "Copied .next/static to standalone"

# 2. Copy public to standalone/public
$destPublic = "$standaloneDir\public"
if (Test-Path $destPublic) { Remove-Item -Recurse -Force $destPublic }
Copy-Item -Recurse -Force "$frontendDir\public" $destPublic
Write-Host "Copied public to standalone"

# 3. Prepend UV_THREADPOOL_SIZE = 1 to standalone/server.js
$serverJsPath = "$standaloneDir\server.js"
$serverContent = Get-Content -Raw $serverJsPath
if ($serverContent -notmatch "UV_THREADPOOL_SIZE") {
    $patched = "process.env.UV_THREADPOOL_SIZE = '1';`n" + $serverContent
    Set-Content -Path $serverJsPath -Value $patched -NoNewline
    Write-Host "Patched server.js with UV_THREADPOOL_SIZE=1"
}

# 4. Create tar.gz archive
$archivePath = "$frontendDir\standalone-dist.tar.gz"
if (Test-Path $archivePath) { Remove-Item -Force $archivePath }
tar.exe -czf $archivePath -C $standaloneDir .
$size = (Get-Item $archivePath).Length / 1MB
Write-Host "Created standalone-dist.tar.gz ($([Math]::Round($size, 2)) MB)"
