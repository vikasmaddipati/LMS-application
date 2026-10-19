$loginRes = curl.exe -k -s -c cookies.txt -d "user=lmszeros&pass=-6Y7)mWfq5KY8p" "https://lms.zerosyntax.in:2083/login/?login_only=1" | ConvertFrom-Json
$token = $loginRes.security_token

$shCode = @"
#!/bin/bash
echo "=== BEFORE KILL ===" > /home/lmszeros/ps_output.txt
/bin/ps aux >> /home/lmszeros/ps_output.txt 2>&1
/usr/bin/killall -9 node >> /home/lmszeros/ps_output.txt 2>&1
/usr/bin/pkill -9 -u lmszeros -f node >> /home/lmszeros/ps_output.txt 2>&1
/usr/bin/pkill -9 -u lmszeros -f npm >> /home/lmszeros/ps_output.txt 2>&1
/usr/bin/pkill -9 -u lmszeros -f next >> /home/lmszeros/ps_output.txt 2>&1
echo "=== AFTER KILL ===" >> /home/lmszeros/ps_output.txt
/bin/ps aux >> /home/lmszeros/ps_output.txt 2>&1
"@

$body = "dir=" + [System.Uri]::EscapeDataString("/home/lmszeros") + "&file=run_cleanup.sh&content=" + [System.Uri]::EscapeDataString($shCode)
curl.exe -k -s -b cookies.txt -d $body "https://lms.zerosyntax.in:2083$token/execute/Fileman/save_file_content" | Out-Null
Write-Host "Uploaded run_cleanup.sh"

$cronCmd = "/bin/bash /home/lmszeros/run_cleanup.sh"
$cronUrl = "https://lms.zerosyntax.in:2083$token/json-api/cpanel?cpanel_jsonapi_module=Cron&cpanel_jsonapi_func=add_line&cpanel_jsonapi_apiversion=2&command=" + [System.Uri]::EscapeDataString($cronCmd) + "&minute=*&hour=*&day=*&month=*&weekday=*"

$res = curl.exe -k -s -b cookies.txt $cronUrl | ConvertFrom-Json
Write-Host ($res | ConvertTo-Json -Depth 4)
