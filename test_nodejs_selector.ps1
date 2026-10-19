$loginRes = curl.exe -k -s -c cookies.txt -d "user=lmszeros&pass=-6Y7)mWfq5KY8p" "https://lms.zerosyntax.in:2083/login/?login_only=1" | ConvertFrom-Json
$token = $loginRes.security_token
$html = curl.exe -k -s -b cookies.txt "https://lms.zerosyntax.in:2083$token/frontend/jupiter/nodejs/index.live.lat"
[regex]::Matches($html, '<script[^>]+src=["'']([^"'']+)["'']') | ForEach-Object { $_.Groups[1].Value }
