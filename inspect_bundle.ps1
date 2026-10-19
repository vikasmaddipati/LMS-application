$loginRes = curl.exe -k -s -c cookies.txt -d "user=lmszeros&pass=-6Y7)mWfq5KY8p" "https://lms.zerosyntax.in:2083/login/?login_only=1" | ConvertFrom-Json
$token = $loginRes.security_token

$bundle = curl.exe -k -s -b cookies.txt "https://lms.zerosyntax.in:2083$token/3rdparty/cloudlinux/assets/static/nodejs_selector.bundle.min.js"
Write-Host "Bundle length: $($bundle.Length)"
$matches = [regex]::Matches($bundle, 'action:\s*["'']([^"'']+)["'']')
$matches | ForEach-Object { $_.Value } | Select-Object -Unique | ForEach-Object { Write-Host $_ }
