$loginRes = curl.exe -k -s -c cookies.txt -d "user=lmszeros&pass=-6Y7)mWfq5KY8p" "https://lms.zerosyntax.in:2083/login/?login_only=1" | ConvertFrom-Json
$token = $loginRes.security_token
$stats = curl.exe -k -s -b cookies.txt "https://lms.zerosyntax.in:2083$token/execute/StatsBar/get_stats?display=runningprocs%7Cmaxprocs%7Cmemoryusage" | ConvertFrom-Json
Write-Host ($stats | ConvertTo-Json -Depth 4)
