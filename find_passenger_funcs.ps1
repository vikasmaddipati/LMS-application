$loginRes = curl.exe -k -s -c cookies.txt -d "user=lmszeros&pass=-6Y7)mWfq5KY8p" "https://lms.zerosyntax.in:2083/login/?login_only=1" | ConvertFrom-Json
$token = $loginRes.security_token

$funcs = @("list_applications", "list_application", "get_application", "restart_application", "edit_application", "disable_application", "enable_application", "del_application")

foreach ($f in $funcs) {
    $res = curl.exe -k -s -b cookies.txt "https://lms.zerosyntax.in:2083$token/execute/PassengerApps/$f"
    Write-Host "$f => $res"
}
