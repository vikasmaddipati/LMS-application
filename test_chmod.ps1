$loginRes = curl.exe -k -s -c cookies.txt -d "user=lmszeros&pass=-6Y7)mWfq5KY8p" "https://lms.zerosyntax.in:2083/login/?login_only=1" | ConvertFrom-Json
$token = $loginRes.security_token

$scriptCode = @"
#!/bin/bash
export UV_THREADPOOL_SIZE=1
export NODE_OPTIONS="--v8-pool-size=1 --max-old-space-size=256"
exec /opt/alt/alt-nodejs20/root/usr/bin/node --v8-pool-size=1 --max-old-space-size=256 "`$@"
"@

# 1. Save run_node.sh
$body = "dir=" + [System.Uri]::EscapeDataString("/home/lmszeros/lms-frontend") + "&file=run_node.sh&content=" + [System.Uri]::EscapeDataString($scriptCode)
curl.exe -k -s -b cookies.txt -d $body "https://lms.zerosyntax.in:2083$token/execute/Fileman/save_file_content" | Out-Null
Write-Host "run_node.sh saved."

# 2. Chmod 0755
$chmodUrl = "https://lms.zerosyntax.in:2083$token/json-api/cpanel?cpanel_jsonapi_module=Fileman&cpanel_jsonapi_func=fileop&cpanel_jsonapi_apiversion=2&op=chmod&metadata=0755&sourcefiles=/home/lmszeros/lms-frontend/run_node.sh"
$res = curl.exe -k -s -b cookies.txt $chmodUrl | ConvertFrom-Json
Write-Host ($res | ConvertTo-Json -Depth 3)

# 3. Check file list to verify nicemode
$files = curl.exe -k -s -b cookies.txt "https://lms.zerosyntax.in:2083$token/execute/Fileman/list_files?dir=/home/lmszeros/lms-frontend" | ConvertFrom-Json
$nodeSh = $files.data | Where-Object { $_.file -eq "run_node.sh" }
Write-Host "run_node.sh nicemode: $($nodeSh.nicemode)"
