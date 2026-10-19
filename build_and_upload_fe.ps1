$loginRes = curl.exe -k -s -c cookies.txt -d "user=lmszeros&pass=-6Y7)mWfq5KY8p" "https://lms.zerosyntax.in:2083/login/?login_only=1"
$token = ($loginRes | ConvertFrom-Json).security_token
Write-Host "cPanel Login Token:" $token

$staging = "c:\LMS Community Learning Ecosystem\LMS-Enterprise\staging_next"
if (Test-Path $staging) { Remove-Item -Recurse -Force $staging }
New-Item -ItemType Directory -Path "$staging\.next" -Force | Out-Null
Get-ChildItem -Path "lms-frontend\.next" -Exclude "cache","dev" | Copy-Item -Destination "$staging\.next" -Recurse

$tarFile = "c:\LMS Community Learning Ecosystem\LMS-Enterprise\next-dist.tar.gz"
if (Test-Path $tarFile) { Remove-Item -Force $tarFile }
Write-Host "Creating $tarFile..."
tar.exe -czf $tarFile -C $staging .next
Remove-Item -Recurse -Force $staging

$sizeMb = [math]::Round((Get-Item $tarFile).Length / 1MB, 2)
Write-Host "Archive created: $sizeMb MB"

Write-Host "Cleaning existing next-dist.tar.gz on remote..."
curl.exe -k -s -b cookies.txt "https://lms.zerosyntax.in:2083$token/json-api/cpanel?cpanel_jsonapi_module=Fileman&cpanel_jsonapi_func=fileop&cpanel_jsonapi_apiversion=2&op=unlink&sourcefiles=/home/lmszeros/lms-frontend/next-dist.tar.gz" | Out-Null

Write-Host "Uploading $tarFile to /home/lmszeros/lms-frontend..."
$uploadRes = curl.exe -k -s -b cookies.txt -F "dir=/home/lmszeros/lms-frontend" -F "overwrite=1" -F "file=@$tarFile" "https://lms.zerosyntax.in:2083$token/execute/Fileman/upload_files"
Write-Host "Upload result:" $uploadRes

Write-Host "Extracting archive in /home/lmszeros/lms-frontend..."
$extractRes = curl.exe -k -s -b cookies.txt "https://lms.zerosyntax.in:2083$token/json-api/cpanel?cpanel_jsonapi_module=Fileman&cpanel_jsonapi_func=fileop&cpanel_jsonapi_apiversion=2&filelist=1&multiform=1&doubledecode=0&op=extract&metadata=undefined&sourcefiles=/home/lmszeros/lms-frontend/next-dist.tar.gz&destfiles=/home/lmszeros/lms-frontend"
Write-Host "Extract result:" $extractRes

Write-Host "Touching restart.txt..."
$now = (Get-Date).ToString()
$restartBody = "dir=" + [System.Uri]::EscapeDataString("/home/lmszeros/lms-frontend/tmp") + "&file=restart.txt&content=" + [System.Uri]::EscapeDataString($now)
curl.exe -k -s -b cookies.txt -d $restartBody "https://lms.zerosyntax.in:2083$token/execute/Fileman/save_file_content" | Out-Null

Write-Host "Cleaning up remote next-dist.tar.gz..."
curl.exe -k -s -b cookies.txt "https://lms.zerosyntax.in:2083$token/json-api/cpanel?cpanel_jsonapi_module=Fileman&cpanel_jsonapi_func=fileop&cpanel_jsonapi_apiversion=2&op=unlink&sourcefiles=/home/lmszeros/lms-frontend/next-dist.tar.gz" | Out-Null

Write-Host "DEPLOYMENT_COMPLETED_SUCCESSFULLY"
