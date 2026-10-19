$loginRes = curl.exe -k -s -c cookies.txt -d "user=lmszeros&pass=-6Y7)mWfq5KY8p" "https://lms.zerosyntax.in:2083/login/?login_only=1" | ConvertFrom-Json
$token = $loginRes.security_token

$page = curl.exe -k -s -b cookies.txt "https://lms.zerosyntax.in:2083$token/index.html"
$matches = [regex]::Matches($page, '([a-zA-Z0-9_\-\./]+\.(?:live\.lat|html|php|cgi))', [System.Text.RegularExpressions.RegexOptions]::IgnoreCase)
$unique = $matches | ForEach-Object { $_.Groups[1].Value } | Select-Object -Unique
$unique | Where-Object { $_ -like "*node*" -or $_ -like "*cl*" -or $_ -like "*sel*" } | ForEach-Object { Write-Host $_ }
