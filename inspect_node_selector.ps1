$loginRes = curl.exe -k -s -c cookies.txt -d "user=lmszeros&pass=-6Y7)mWfq5KY8p" "https://lms.zerosyntax.in:2083/login/?login_only=1" | ConvertFrom-Json
$token = $loginRes.security_token

$page = curl.exe -k -s -b cookies.txt "https://lms.zerosyntax.in:2083$token/frontend/jupiter/lveversion/nodejs-selector.html.tt"
Write-Host "Length: $($page.Length)"

$scripts = [regex]::Matches($page, '<script[^>]+src=["'']([^"'']+)["'']')
foreach ($s in $scripts) {
    Write-Host "Script: $($s.Groups[1].Value)"
}

$apis = [regex]::Matches($page, '([a-zA-Z0-9_\-\./]+\.(?:live\.pl|live\.php|cgi|json))')
foreach ($a in $apis) {
    Write-Host "API: $($a.Groups[1].Value)"
}
