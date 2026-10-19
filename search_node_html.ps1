$loginRes = curl.exe -k -s -c cookies.txt -d "user=lmszeros&pass=-6Y7)mWfq5KY8p" "https://lms.zerosyntax.in:2083/login/?login_only=1" | ConvertFrom-Json
$token = $loginRes.security_token

$page = curl.exe -k -s -b cookies.txt "https://lms.zerosyntax.in:2083$token/index.html"
$matches = [regex]::Matches($page, '.{0,150}Node.{0,150}', [System.Text.RegularExpressions.RegexOptions]::IgnoreCase)
Write-Host "Total matches: $($matches.Count)"
foreach ($m in $matches) {
    Write-Host "Match: $($m.Value)"
}
