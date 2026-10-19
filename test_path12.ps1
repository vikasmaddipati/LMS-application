$loginRes = curl.exe -k -s -c cookies.txt -d "user=lmszeros&pass=-6Y7)mWfq5KY8p" "https://lms.zerosyntax.in:2083/login/?login_only=1" | ConvertFrom-Json
$token = $loginRes.security_token

$r1 = curl.exe -k -s -b cookies.txt "https://lms.zerosyntax.in:2083$token/frontend/jupiter/lveversion/addon_lvemanager.cgi?cgiaction=knockKnock"
Write-Host "Length of r1: $($r1.Length)"
Write-Host $r1
