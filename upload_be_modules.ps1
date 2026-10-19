$loginRes = curl.exe -k -s -c cookies.txt -d "user=lmszeros&pass=-6Y7)mWfq5KY8p" "https://lms.zerosyntax.in:2083/login/?login_only=1"
$token = ($loginRes | ConvertFrom-Json).security_token
Write-Host "Token: $token"

Write-Host "Uploading backend-runtime-modules.tar.gz (~53 MB)..."
$uploadRes = curl.exe -k -s -b cookies.txt -F "dir=/home/lmszeros/backend" -F "file=@c:\LMS Community Learning Ecosystem\LMS-Enterprise\backend-runtime-modules.tar.gz" "https://lms.zerosyntax.in:2083$token/execute/Fileman/upload_files"
Write-Host "Upload result:" $uploadRes

Write-Host "Extracting into /home/lmszeros/backend..."
$extractRes = curl.exe -k -s -b cookies.txt "https://lms.zerosyntax.in:2083$token/json-api/cpanel?cpanel_jsonapi_module=Fileman&cpanel_jsonapi_func=fileop&cpanel_jsonapi_apiversion=2&filelist=1&multiform=1&doubledecode=0&op=extract&metadata=undefined&sourcefiles=/home/lmszeros/backend/backend-runtime-modules.tar.gz&destfiles=/home/lmszeros/backend"
Write-Host "Extract result:" $extractRes
