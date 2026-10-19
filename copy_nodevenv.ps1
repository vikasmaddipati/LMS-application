$loginRes = curl.exe -k -s -c cookies.txt -d "user=lmszeros&pass=-6Y7)mWfq5KY8p" "https://lms.zerosyntax.in:2083/login/?login_only=1" | ConvertFrom-Json
$token = $loginRes.security_token

$copyUrl = "https://lms.zerosyntax.in:2083$token/json-api/cpanel?cpanel_jsonapi_module=Fileman&cpanel_jsonapi_func=fileop&cpanel_jsonapi_apiversion=2&op=copy&sourcefiles=/home/lmszeros/nodevenv/lms-frontend&destfiles=/home/lmszeros/nodevenv/backend"
$res = curl.exe -k -s -b cookies.txt $copyUrl | ConvertFrom-Json
Write-Host ($res | ConvertTo-Json -Depth 3)
