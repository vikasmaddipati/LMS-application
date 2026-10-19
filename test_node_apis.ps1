$loginRes = curl.exe -k -s -c cookies.txt -d "user=lmszeros&pass=-6Y7)mWfq5KY8p" "https://lms.zerosyntax.in:2083/login/?login_only=1" | ConvertFrom-Json
$token = $loginRes.security_token

$test1 = curl.exe -k -s -b cookies.txt "https://lms.zerosyntax.in:2083$token/json-api/cpanel?cpanel_jsonapi_module=NodeJS&cpanel_jsonapi_func=get_apps&cpanel_jsonapi_apiversion=2"
Write-Host "NodeJS get_apps: $test1"

$test2 = curl.exe -k -s -b cookies.txt "https://lms.zerosyntax.in:2083$token/execute/NodeJS/get_apps"
Write-Host "UAPI NodeJS: $test2"

$test3 = curl.exe -k -s -b cookies.txt "https://lms.zerosyntax.in:2083$token/execute/CloudLinux/nodejs_selector"
Write-Host "CloudLinux: $test3"
