$loginRes = curl.exe -k -s -c cookies.txt -d "user=lmszeros&pass=-6Y7)mWfq5KY8p" "https://lms.zerosyntax.in:2083/login/?login_only=1"
$token = ($loginRes | ConvertFrom-Json).security_token
Write-Host "cPanel Login Token:" $token

$tarFile = "c:\LMS Community Learning Ecosystem\LMS-Enterprise\standalone-dist.tar.gz"
$sizeMb = [math]::Round((Get-Item $tarFile).Length / 1MB, 2)
Write-Host "Local archive size: $sizeMb MB"

Write-Host "Cleaning existing standalone-dist.tar.gz on remote..."
curl.exe -k -s -b cookies.txt "https://lms.zerosyntax.in:2083$token/json-api/cpanel?cpanel_jsonapi_module=Fileman&cpanel_jsonapi_func=fileop&cpanel_jsonapi_apiversion=2&op=unlink&sourcefiles=/home/lmszeros/lms-frontend/standalone-dist.tar.gz" | Out-Null

Write-Host "Uploading $tarFile to /home/lmszeros/lms-frontend..."
$uploadRes = curl.exe -k -s -b cookies.txt -F "dir=/home/lmszeros/lms-frontend" -F "overwrite=1" -F "file=@$tarFile" "https://lms.zerosyntax.in:2083$token/execute/Fileman/upload_files"
Write-Host "Upload result:" $uploadRes

Write-Host "Extracting archive into /home/lmszeros/lms-frontend..."
$extractRes = curl.exe -k -s -b cookies.txt "https://lms.zerosyntax.in:2083$token/json-api/cpanel?cpanel_jsonapi_module=Fileman&cpanel_jsonapi_func=fileop&cpanel_jsonapi_apiversion=2&filelist=1&multiform=1&doubledecode=0&op=extract&metadata=undefined&sourcefiles=/home/lmszeros/lms-frontend/standalone-dist.tar.gz&destfiles=/home/lmszeros/lms-frontend"
Write-Host "Extract result:" $extractRes

Write-Host "Cleaning up remote standalone-dist.tar.gz..."
curl.exe -k -s -b cookies.txt "https://lms.zerosyntax.in:2083$token/json-api/cpanel?cpanel_jsonapi_module=Fileman&cpanel_jsonapi_func=fileop&cpanel_jsonapi_apiversion=2&op=unlink&sourcefiles=/home/lmszeros/lms-frontend/standalone-dist.tar.gz" | Out-Null

# Update .htaccess
$htaccessContent = @"
# DO NOT REMOVE. CLOUDLINUX PASSENGER CONFIGURATION BEGIN
PassengerAppRoot "/home/lmszeros/lms-frontend"
PassengerBaseURI "/"
PassengerNodejs "/opt/alt/alt-nodejs20/root/usr/bin/node"
PassengerAppType node
PassengerStartupFile server.js
PassengerAppEnv production
# DO NOT REMOVE. CLOUDLINUX PASSENGER CONFIGURATION END
<IfModule mime_module>
  AddHandler application/x-httpd-ea-php82 .php .php8 .phtml
</IfModule>
<IfModule php8_module>
   php_value error_log "/home/lmszeros/logs/php.error.log"
   php_flag log_errors On
</IfModule>
<IfModule lsapi_module>
   php_value error_log "/home/lmszeros/logs/php.error.log"
   php_flag log_errors On
</IfModule>
"@
$bodyHt = "dir=" + [System.Uri]::EscapeDataString("/home/lmszeros/public_html") + "&file=.htaccess&content=" + [System.Uri]::EscapeDataString($htaccessContent)
curl.exe -k -s -b cookies.txt -d $bodyHt "https://lms.zerosyntax.in:2083$token/execute/Fileman/save_file_content" | Out-Null
Write-Host "public_html/.htaccess configured."

# Clear stderr.log
$bodyStderr = "dir=" + [System.Uri]::EscapeDataString("/home/lmszeros/lms-frontend") + "&file=stderr.log&content=" + [System.Uri]::EscapeDataString("")
curl.exe -k -s -b cookies.txt -d $bodyStderr "https://lms.zerosyntax.in:2083$token/execute/Fileman/save_file_content" | Out-Null

# Touch restart.txt
$now = (Get-Date).ToString()
$bodyRestart = "dir=" + [System.Uri]::EscapeDataString("/home/lmszeros/lms-frontend/tmp") + "&file=restart.txt&content=" + [System.Uri]::EscapeDataString($now)
curl.exe -k -s -b cookies.txt -d $bodyRestart "https://lms.zerosyntax.in:2083$token/execute/Fileman/save_file_content" | Out-Null
Write-Host "Cleared stderr and touched restart.txt."

# Clean local staging
$staging = "c:\LMS Community Learning Ecosystem\LMS-Enterprise\staging_standalone"
if (Test-Path $staging) { Remove-Item -Recurse -Force $staging }
Write-Host "Local staging directory cleaned up."
Write-Host "STANDALONE_DEPLOYMENT_COMPLETE"
