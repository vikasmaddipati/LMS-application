$loginRes = curl.exe -k -s -c cookies.txt -d "user=lmszeros&pass=-6Y7)mWfq5KY8p" "https://lms.zerosyntax.in:2083/login/?login_only=1" | ConvertFrom-Json
$token = $loginRes.security_token

$res = curl.exe -k -s -b cookies.txt "https://lms.zerosyntax.in:2083$token/json-api/cpanel?cpanel_jsonapi_module=PassengerApps&cpanel_jsonapi_func=list_applications&cpanel_jsonapi_apiversion=2"
Write-Host "PassengerApps: $res"

$res2 = curl.exe -k -s -b cookies.txt "https://lms.zerosyntax.in:2083$token/execute/PassengerApps/list_applications"
Write-Host "UAPI PassengerApps: $res2"
