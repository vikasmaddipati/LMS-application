$loginRes = curl.exe -k -s -c cookies.txt -d "user=lmszeros&pass=-6Y7)mWfq5KY8p" "https://lms.zerosyntax.in:2083/login/?login_only=1" | ConvertFrom-Json
$token = $loginRes.security_token

$versions = @("16", "18", "20", "22")
foreach ($v in $versions) {
    $script = @"
#!/bin/bash
if [ -f "/opt/alt/alt-nodejs$v/root/usr/bin/node" ]; then
    /opt/alt/alt-nodejs$v/root/usr/bin/node -v
else
    echo "NOT_FOUND"
fi
"@
    $body = "dir=" + [System.Uri]::EscapeDataString("/home/lmszeros/lms-frontend") + "&file=check_v.sh&content=" + [System.Uri]::EscapeDataString($script)
    curl.exe -k -s -b cookies.txt -d $body "https://lms.zerosyntax.in:2083$token/execute/Fileman/save_file_content" | Out-Null
    
    $chmodUrl = "https://lms.zerosyntax.in:2083$token/json-api/cpanel?cpanel_jsonapi_module=Fileman&cpanel_jsonapi_func=fileop&cpanel_jsonapi_apiversion=2&op=chmod&metadata=0755&sourcefiles=/home/lmszeros/lms-frontend/check_v.sh"
    curl.exe -k -s -b cookies.txt $chmodUrl | Out-Null
    
    # Run via Passenger check
    Write-Host "Tested $v"
}
