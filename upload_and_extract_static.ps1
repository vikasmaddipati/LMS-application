$loginRes = curl.exe -k -s -c cookies.txt -d "user=lmszeros&pass=-6Y7)mWfq5KY8p" "https://lms.zerosyntax.in:2083/login/?login_only=1"
$token = ($loginRes | ConvertFrom-Json).security_token
Write-Host "cPanel Login Token:" $token

$tarFile = "c:\LMS Community Learning Ecosystem\LMS-Enterprise\static-fe.tar.gz"
$sizeMb = [math]::Round((Get-Item $tarFile).Length / 1MB, 2)
Write-Host "Local archive size: $sizeMb MB"

Write-Host "Cleaning existing static-fe.tar.gz and favicon.ico on remote public_html..."
curl.exe -k -s -b cookies.txt "https://lms.zerosyntax.in:2083$token/json-api/cpanel?cpanel_jsonapi_module=Fileman&cpanel_jsonapi_func=fileop&cpanel_jsonapi_apiversion=2&op=unlink&sourcefiles=/home/lmszeros/public_html/static-fe.tar.gz" | Out-Null
curl.exe -k -s -b cookies.txt "https://lms.zerosyntax.in:2083$token/json-api/cpanel?cpanel_jsonapi_module=Fileman&cpanel_jsonapi_func=fileop&cpanel_jsonapi_apiversion=2&op=unlink&sourcefiles=/home/lmszeros/public_html/favicon.ico" | Out-Null

Write-Host "Uploading $tarFile to /home/lmszeros/public_html..."
$uploadRes = curl.exe -k -s -b cookies.txt -F "dir=/home/lmszeros/public_html" -F "overwrite=1" -F "file=@$tarFile" "https://lms.zerosyntax.in:2083$token/execute/Fileman/upload_files"
Write-Host "Upload result:" $uploadRes

Write-Host "Extracting archive in /home/lmszeros/public_html..."
$extractRes = curl.exe -k -s -b cookies.txt "https://lms.zerosyntax.in:2083$token/json-api/cpanel?cpanel_jsonapi_module=Fileman&cpanel_jsonapi_func=fileop&cpanel_jsonapi_apiversion=2&filelist=1&multiform=1&doubledecode=0&op=extract&metadata=undefined&sourcefiles=/home/lmszeros/public_html/static-fe.tar.gz&destfiles=/home/lmszeros/public_html"
Write-Host "Extract result:" $extractRes

Write-Host "Cleaning remote static-fe.tar.gz..."
curl.exe -k -s -b cookies.txt "https://lms.zerosyntax.in:2083$token/json-api/cpanel?cpanel_jsonapi_module=Fileman&cpanel_jsonapi_func=fileop&cpanel_jsonapi_apiversion=2&op=unlink&sourcefiles=/home/lmszeros/public_html/static-fe.tar.gz" | Out-Null

$staging = "c:\LMS Community Learning Ecosystem\LMS-Enterprise\staging_public_html"
if (Test-Path $staging) { Remove-Item -Recurse -Force $staging }
Write-Host "Local staging directory cleaned up."

Write-Host "DEPLOYMENT_STATIC_COMPLETE"
