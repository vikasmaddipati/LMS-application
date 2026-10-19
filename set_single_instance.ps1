$loginRes = curl.exe -k -s -c cookies.txt -d "user=lmszeros&pass=-6Y7)mWfq5KY8p" "https://lms.zerosyntax.in:2083/login/?login_only=1" | ConvertFrom-Json
$token = $loginRes.security_token

# 1. Update public_html/.htaccess
$feHtaccess = @"
# DO NOT REMOVE. CLOUDLINUX PASSENGER CONFIGURATION BEGIN
PassengerAppRoot "/home/lmszeros/lms-frontend"
PassengerBaseURI "/"
PassengerNodejs "/home/lmszeros/lms-frontend/run_node.sh"
PassengerAppType node
PassengerStartupFile server.js
PassengerAppEnv production
PassengerMaxInstances 1
PassengerMinInstances 1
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

$bodyFeHt = "dir=" + [System.Uri]::EscapeDataString("/home/lmszeros/public_html") + "&file=.htaccess&content=" + [System.Uri]::EscapeDataString($feHtaccess)
curl.exe -k -s -b cookies.txt -d $bodyFeHt "https://lms.zerosyntax.in:2083$token/execute/Fileman/save_file_content" | Out-Null
Write-Host "Updated public_html/.htaccess."

# 2. Update public_html/api/.htaccess
$apiHtaccess = @"
# DO NOT REMOVE. CLOUDLINUX PASSENGER CONFIGURATION BEGIN
PassengerAppRoot "/home/lmszeros/backend"
PassengerBaseURI "/"
PassengerNodejs "/home/lmszeros/lms-frontend/run_node.sh"
PassengerAppType node
PassengerStartupFile server.js
PassengerAppEnv production
PassengerMaxInstances 1
PassengerMinInstances 1
# DO NOT REMOVE. CLOUDLINUX PASSENGER CONFIGURATION END
"@

$bodyApiHt = "dir=" + [System.Uri]::EscapeDataString("/home/lmszeros/public_html/api") + "&file=.htaccess&content=" + [System.Uri]::EscapeDataString($apiHtaccess)
curl.exe -k -s -b cookies.txt -d $bodyApiHt "https://lms.zerosyntax.in:2083$token/execute/Fileman/save_file_content" | Out-Null
Write-Host "Updated public_html/api/.htaccess."

# 3. Clear stderr
$bodyStderr = "dir=" + [System.Uri]::EscapeDataString("/home/lmszeros/lms-frontend") + "&file=stderr.log&content=" + [System.Uri]::EscapeDataString("")
curl.exe -k -s -b cookies.txt -d $bodyStderr "https://lms.zerosyntax.in:2083$token/execute/Fileman/save_file_content" | Out-Null

# 4. Touch restart
$now = (Get-Date).ToString()
$bodyRestart = "dir=" + [System.Uri]::EscapeDataString("/home/lmszeros/lms-frontend/tmp") + "&file=restart.txt&content=" + [System.Uri]::EscapeDataString($now)
curl.exe -k -s -b cookies.txt -d $bodyRestart "https://lms.zerosyntax.in:2083$token/execute/Fileman/save_file_content" | Out-Null
Write-Host "Restart triggered."
