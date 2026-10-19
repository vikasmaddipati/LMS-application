$loginRes = curl.exe -k -s -c cookies.txt -d "user=lmszeros&pass=-6Y7)mWfq5KY8p" "https://lms.zerosyntax.in:2083/login/?login_only=1" | ConvertFrom-Json
$token = $loginRes.security_token

$mods = @("CloudLinux", "cloudlinux", "Lve", "lve", "Nodejs", "nodejs", "Selector", "selector")
foreach ($m in $mods) {
    $r = curl.exe -k -s -b cookies.txt "https://lms.zerosyntax.in:2083$token/json-api/cpanel?cpanel_jsonapi_module=$m&cpanel_jsonapi_func=test&cpanel_jsonapi_apiversion=2" | ConvertFrom-Json
    if ($r.cpanelresult.error -notmatch "Could not find module") {
        Write-Host "FOUND MODULE: $m => $($r.cpanelresult.error)"
    }
}
