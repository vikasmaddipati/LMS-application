$loginRes = curl.exe -k -s -c cookies.txt -d "user=lmszeros&pass=-6Y7)mWfq5KY8p" "https://lms.zerosyntax.in:2083/login/?login_only=1" | ConvertFrom-Json
$token = $loginRes.security_token

$phpCode = '<?php
header("Content-Type: text/plain");
echo "=== PS AUX ===\n";
echo shell_exec("ps aux 2>&1");
echo "\n=== URECORDS / PROC COUNT ===\n";
echo shell_exec("cat /proc/user_beancounters 2>&1");
'

$body = "dir=" + [System.Uri]::EscapeDataString("/home/lmszeros/public_html") + "&file=ps_test.php&content=" + [System.Uri]::EscapeDataString($phpCode)
$res = curl.exe -k -s -b cookies.txt -d $body "https://lms.zerosyntax.in:2083$token/execute/Fileman/save_file_content"
Write-Host "Uploaded ps_test.php"
