$loginRes = curl.exe -k -s -c cookies.txt -d "user=lmszeros&pass=-6Y7)mWfq5KY8p" "https://lms.zerosyntax.in:2083/login/?login_only=1" | ConvertFrom-Json
$token = $loginRes.security_token

$reqUrl = "https://lms.zerosyntax.in:2083$token/3rdparty/cloudlinux/cloudlinux-selector.cgi"
$r = curl.exe -k -s -b cookies.txt -d "cgiaction=sendRequest" $reqUrl
Write-Host "sendRequest via form: $r"

$r2 = curl.exe -k -s -b cookies.txt -d "cgiaction=sendRequest&action=get_data" $reqUrl
Write-Host "with action=get_data: $r2"

$r3 = curl.exe -k -s -b cookies.txt -d "cgiaction=sendRequest&action=initial_data" $reqUrl
Write-Host "with action=initial_data: $r3"
