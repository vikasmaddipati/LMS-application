$loginRes = curl.exe -k -s -c cookies.txt -d "user=lmszeros&pass=-6Y7)mWfq5KY8p" "https://lms.zerosyntax.in:2083/login/?login_only=1" | ConvertFrom-Json
$token = $loginRes.security_token

$killCmd = "pkill -9 -u lmszeros -f node"
$cronUrl = "https://lms.zerosyntax.in:2083$token/json-api/cpanel?cpanel_jsonapi_module=Cron&cpanel_jsonapi_func=add_line&cpanel_jsonapi_apiversion=2&command=" + [System.Uri]::EscapeDataString($killCmd) + "&minute=*&hour=*&day=*&month=*&weekday=*"

$res = curl.exe -k -s -b cookies.txt $cronUrl | ConvertFrom-Json
Write-Host ($res | ConvertTo-Json -Depth 4)
