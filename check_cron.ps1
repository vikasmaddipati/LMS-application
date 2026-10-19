$loginRes = curl.exe -k -s -c cookies.txt -d "user=lmszeros&pass=-6Y7)mWfq5KY8p" "https://lms.zerosyntax.in:2083/login/?login_only=1" | ConvertFrom-Json
$token = $loginRes.security_token

$cronList = curl.exe -k -s -b cookies.txt "https://lms.zerosyntax.in:2083$token/execute/Cron/list_cron" | ConvertFrom-Json
Write-Host ($cronList | ConvertTo-Json -Depth 3)
