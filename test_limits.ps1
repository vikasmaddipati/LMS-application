$loginRes = curl.exe -k -s -c cookies.txt -d "user=lmszeros&pass=-6Y7)mWfq5KY8p" "https://lms.zerosyntax.in:2083/login/?login_only=1" | ConvertFrom-Json
$token = $loginRes.security_token

$reqUrl = "https://lms.zerosyntax.in:2083$token/3rdparty/cloudlinux/cloudlinux-selector.cgi?cgiaction=sendRequest"
$r = curl.exe -k -s -b cookies.txt -d "command=external-info" $reqUrl
Write-Host "external-info: $r"
