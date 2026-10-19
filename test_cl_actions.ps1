$loginRes = curl.exe -k -s -c cookies.txt -d "user=lmszeros&pass=-6Y7)mWfq5KY8p" "https://lms.zerosyntax.in:2083/login/?login_only=1" | ConvertFrom-Json
$token = $loginRes.security_token

$pingUrl = "https://lms.zerosyntax.in:2083$token/3rdparty/cloudlinux/cloudlinux-selector.cgi?cgiaction=knockKnock"
$r = curl.exe -k -s -b cookies.txt $pingUrl
Write-Host "Ping response: $r"

$reqUrl = "https://lms.zerosyntax.in:2083$token/3rdparty/cloudlinux/cloudlinux-selector.cgi?cgiaction=sendRequest"
$r2 = curl.exe -k -s -b cookies.txt -X POST $reqUrl
Write-Host "SendRequest empty POST: $r2"
