$loginRes = curl.exe -k -s -c cookies.txt -d "user=lmszeros&pass=-6Y7)mWfq5KY8p" "https://lms.zerosyntax.in:2083/login/?login_only=1" | ConvertFrom-Json
$token = $loginRes.security_token

$bundle = curl.exe -k -s -b cookies.txt "https://lms.zerosyntax.in:2083$token/3rdparty/cloudlinux/assets/static/nodejs_selector.bundle.min.js"
$matches = [regex]::Matches($bundle, 'cloudlinux-selector\.cgi[^"]*')
foreach ($m in $matches) {
    Write-Host $m.Value
}

$matches2 = [regex]::Matches($bundle, 'restart|stop|start')
Write-Host "Restart/stop/start count: $($matches2.Count)"
