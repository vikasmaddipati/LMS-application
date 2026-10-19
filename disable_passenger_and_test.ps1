$loginRes = curl.exe -k -s -c cookies.txt -d "user=lmszeros&pass=-6Y7)mWfq5KY8p" "https://lms.zerosyntax.in:2083/login/?login_only=1" | ConvertFrom-Json
$token = $loginRes.security_token

# Put test.php
$php = '<?php echo "PHP_WORKS_PERFECTLY"; ?>'
$bodyPhp = "dir=" + [System.Uri]::EscapeDataString("/home/lmszeros/public_html") + "&file=test.php&content=" + [System.Uri]::EscapeDataString($php)
curl.exe -k -s -b cookies.txt -d $bodyPhp "https://lms.zerosyntax.in:2083$token/execute/Fileman/save_file_content" | Out-Null
Write-Host "test.php uploaded."

# Set .htaccess without Passenger
$purePhp = @"
PassengerEnabled off
# Set ea-php82
<IfModule mime_module>
  AddHandler application/x-httpd-ea-php82 .php .php8 .phtml
</IfModule>
"@
$bodyHt = "dir=" + [System.Uri]::EscapeDataString("/home/lmszeros/public_html") + "&file=.htaccess&content=" + [System.Uri]::EscapeDataString($purePhp)
curl.exe -k -s -b cookies.txt -d $bodyHt "https://lms.zerosyntax.in:2083$token/execute/Fileman/save_file_content" | Out-Null
Write-Host ".htaccess updated."
