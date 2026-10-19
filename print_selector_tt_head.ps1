$loginRes = curl.exe -k -s -c cookies.txt -d "user=lmszeros&pass=-6Y7)mWfq5KY8p" "https://lms.zerosyntax.in:2083/login/?login_only=1" | ConvertFrom-Json
$token = $loginRes.security_token

$page = curl.exe -k -s -b cookies.txt "https://lms.zerosyntax.in:2083$token/frontend/jupiter/lveversion/nodejs-selector.html.tt"
for ($i = 100; $i -lt [Math]::Min(200, $page.Length); $i++) {
    Write-Host "$i : $($page[$i])"
}
