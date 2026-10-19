$loginRes = curl.exe -k -s -c cookies.txt -d "user=lmszeros&pass=-6Y7)mWfq5KY8p" "https://lms.zerosyntax.in:2083/login/?login_only=1" | ConvertFrom-Json
$token = $loginRes.security_token

$funcs = @("list_apps", "listapps", "status", "restart", "stop", "start", "destroy", "edit_app", "restart_app", "stop_app", "get_installed_versions", "get_versions")

foreach ($f in $funcs) {
    $res = curl.exe -k -s -b cookies.txt "https://lms.zerosyntax.in:2083$token/json-api/cpanel?cpanel_jsonapi_module=NodeJS&cpanel_jsonapi_func=$f&cpanel_jsonapi_apiversion=2" | ConvertFrom-Json
    if ($res.cpanelresult.error -notmatch "Could not find function") {
        Write-Host "FOUND FUNCTION: $f"
        Write-Host ($res | ConvertTo-Json -Depth 3)
    }
}
