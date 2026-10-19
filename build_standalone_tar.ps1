$staging = "c:\LMS Community Learning Ecosystem\LMS-Enterprise\staging_standalone"
$frontendDir = "c:\LMS Community Learning Ecosystem\LMS-Enterprise\lms-frontend"
$standaloneDir = "$frontendDir\.next\standalone"

if (Test-Path $staging) { Remove-Item -Recurse -Force $staging }
New-Item -ItemType Directory -Path $staging -Force | Out-Null

Write-Host "Copying files to staging..."
# Copy server.js
Copy-Item "$standaloneDir\server.js" "$staging\server.js"
# Copy package.json
Copy-Item "$standaloneDir\package.json" "$staging\package.json"
# Copy .env.production
if (Test-Path "$standaloneDir\.env.production") {
    Copy-Item "$standaloneDir\.env.production" "$staging\.env.production"
}

# Copy .next
New-Item -ItemType Directory -Path "$staging\.next" -Force | Out-Null
Copy-Item -Recurse -Force "$standaloneDir\.next\*" "$staging\.next\"
# Ensure static is inside .next
Copy-Item -Recurse -Force "$frontendDir\.next\static" "$staging\.next\static"

# Copy public
Copy-Item -Recurse -Force "$frontendDir\public" "$staging\public"

# Copy node_modules
Copy-Item -Recurse -Force "$standaloneDir\node_modules" "$staging\node_modules"

Write-Host "Staging ready. Creating tar archive..."
$tarFile = "c:\LMS Community Learning Ecosystem\LMS-Enterprise\standalone-dist.tar.gz"
if (Test-Path $tarFile) { Remove-Item -Force $tarFile }

tar.exe -czf $tarFile -C $staging .next node_modules public server.js package.json

$sizeMb = [math]::Round((Get-Item $tarFile).Length / 1MB, 2)
Write-Host "Archive created: $sizeMb MB"
