$loginRes = curl.exe -k -s -c cookies.txt -d "user=lmszeros&pass=-6Y7)mWfq5KY8p" "https://lms.zerosyntax.in:2083/login/?login_only=1" | ConvertFrom-Json
$token = $loginRes.security_token

# 1. Update /home/lmszeros/nodevenv/lms-frontend/20/bin/node
$wrapper = @"
#!/bin/bash
export CL_NODEHOME="/opt/alt/alt-nodejs20/root"
export NODE_PATH="/home/lmszeros/lms-frontend/node_modules:/home/lmszeros/nodevenv/lms-frontend/20/lib/node_modules:`$CL_NODEHOME/lib/node_modules"
export PATH="/home/lmszeros/nodevenv/lms-frontend/20/bin:`$CL_NODEHOME/usr/bin:`$PATH"
export UV_THREADPOOL_SIZE=1
export NODE_OPTIONS="--v8-pool-size=1 --max-old-space-size=256"

exec /opt/alt/alt-nodejs20/root/usr/bin/node --v8-pool-size=1 --max-old-space-size=256 "`$@"
"@

$bodyWrap = "dir=" + [System.Uri]::EscapeDataString("/home/lmszeros/nodevenv/lms-frontend/20/bin") + "&file=node&content=" + [System.Uri]::EscapeDataString($wrapper)
curl.exe -k -s -b cookies.txt -d $bodyWrap "https://lms.zerosyntax.in:2083$token/execute/Fileman/save_file_content" | Out-Null
Write-Host "Updated node wrapper."

# 2. Update public_html/.htaccess to point to this wrapper
$htaccess = @"
# DO NOT REMOVE. CLOUDLINUX PASSENGER CONFIGURATION BEGIN
PassengerAppRoot "/home/lmszeros/lms-frontend"
PassengerBaseURI "/"
PassengerNodejs "/home/lmszeros/nodevenv/lms-frontend/20/bin/node"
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

$bodyHt = "dir=" + [System.Uri]::EscapeDataString("/home/lmszeros/public_html") + "&file=.htaccess&content=" + [System.Uri]::EscapeDataString($htaccess)
curl.exe -k -s -b cookies.txt -d $bodyHt "https://lms.zerosyntax.in:2083$token/execute/Fileman/save_file_content" | Out-Null
Write-Host "Updated .htaccess."

# 3. Clear stderr.log
$bodyStderr = "dir=" + [System.Uri]::EscapeDataString("/home/lmszeros/lms-frontend") + "&file=stderr.log&content=" + [System.Uri]::EscapeDataString("")
curl.exe -k -s -b cookies.txt -d $bodyStderr "https://lms.zerosyntax.in:2083$token/execute/Fileman/save_file_content" | Out-Null
Write-Host "Cleared stderr."

# 4. Touch restart.txt
$now = (Get-Date).ToString()
$bodyRestart = "dir=" + [System.Uri]::EscapeDataString("/home/lmszeros/lms-frontend/tmp") + "&file=restart.txt&content=" + [System.Uri]::EscapeDataString($now)
curl.exe -k -s -b cookies.txt -d $bodyRestart "https://lms.zerosyntax.in:2083$token/execute/Fileman/save_file_content" | Out-Null
Write-Host "Restart triggered."
