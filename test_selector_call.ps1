$loginRes = curl.exe -k -s -c cookies.txt -d "user=lmszeros&pass=-6Y7)mWfq5KY8p" "https://lms.zerosyntax.in:2083/login/?login_only=1" | ConvertFrom-Json
$token = $loginRes.security_token

$reqUrl = "https://lms.zerosyntax.in:2083$token/3rdparty/cloudlinux/cloudlinux-selector.cgi?cgiaction=sendRequest"

Write-Host "--- Test 1: spa-get-user-info ---"
$r1 = curl.exe -k -s -b cookies.txt -d "command=spa-get-user-info" $reqUrl
Write-Host $r1

Write-Host "--- Test 2: selector get nodejs ---"
$r2 = curl.exe -k -s -b cookies.txt -d "command=selector&method=get&params[interpreter]=nodejs" $reqUrl
Write-Host $r2
