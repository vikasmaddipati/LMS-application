$loginRes = curl.exe -k -s -c cookies.txt -d "user=lmszeros&pass=-6Y7)mWfq5KY8p" "https://lms.zerosyntax.in:2083/login/?login_only=1" | ConvertFrom-Json
$token = $loginRes.security_token

$lve = curl.exe -k -s -b cookies.txt "https://lms.zerosyntax.in:2083$token/execute/CloudLinux/get_user_info"
Write-Host "CloudLinux user info: $lve"
