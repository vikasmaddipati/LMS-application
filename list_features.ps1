$loginRes = curl.exe -k -s -c cookies.txt -d "user=lmszeros&pass=-6Y7)mWfq5KY8p" "https://lms.zerosyntax.in:2083/login/?login_only=1" | ConvertFrom-Json
$token = $loginRes.security_token

$features = curl.exe -k -s -b cookies.txt "https://lms.zerosyntax.in:2083$token/execute/Features/list_features" | ConvertFrom-Json
$features.data | Where-Object { $_ -like "*terminal*" -or $_ -like "*ssh*" -or $_ -like "*cron*" -or $_ -like "*node*" } | ForEach-Object { Write-Host $_ }
