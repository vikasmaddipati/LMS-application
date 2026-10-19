$loginRes = curl.exe -k -s -c cookies.txt -d "user=lmszeros&pass=-6Y7)mWfq5KY8p" "https://lms.zerosyntax.in:2083/login/?login_only=1" | ConvertFrom-Json
$token = $loginRes.security_token

$page = curl.exe -k -s -b cookies.txt "https://lms.zerosyntax.in:2083$token/frontend/jupiter/index.html"
Write-Host "Length: $($page.Length)"

$matches = [regex]::Matches($page, 'href="([^"]+)"')
foreach ($m in $matches) {
    if ($m.Groups[1].Value -like "*node*" -or $m.Groups[1].Value -like "*selector*" -or $m.Groups[1].Value -like "*lve*") {
        Write-Host "Link: $($m.Groups[1].Value)"
    }
}

$appMatches = [regex]::Matches($page, '"item":\s*"([^"]+)"')
foreach ($a in $appMatches) {
    if ($a.Groups[1].Value -like "*node*") {
        Write-Host "App item: $($a.Groups[1].Value)"
    }
}
