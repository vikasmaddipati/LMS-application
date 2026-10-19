$loginRes = curl.exe -k -s -c cookies.txt -d "user=lmszeros&pass=-6Y7)mWfq5KY8p" "https://lms.zerosyntax.in:2083/login/?login_only=1" | ConvertFrom-Json
$token = $loginRes.security_token

Write-Host "1. Updating /home/lmszeros/backend/.env with connection_limit=5..."
$env = @'
DATABASE_URL="mysql://lmszeros_usr:LmsDb%40Pass2026%21@localhost:3306/lmszeros_lms?connection_limit=5&pool_timeout=20"
UV_THREADPOOL_SIZE=4
JWT_SECRET="lms-enterprise-super-secure-production-jwt-key-2026-min-32-chars"
JWT_REFRESH_SECRET="lms-enterprise-refresh-secret-key-min-32-chars-long"
JWT_ACCESS_EXPIRES_IN="7d"
PORT=5000
FRONTEND_URL="https://lms.zerosyntax.in"
NODE_ENV="production"
'@
$bodyEnv = "dir=" + [System.Uri]::EscapeDataString("/home/lmszeros/backend") + "&file=.env&content=" + [System.Uri]::EscapeDataString($env)
curl.exe -k -s -b cookies.txt -d $bodyEnv "https://lms.zerosyntax.in:2083$token/execute/Fileman/save_file_content" | Out-Null

Write-Host "2. Updating /home/lmszeros/lms-frontend/run_node.sh with max-old-space-size=512..."
$sh = @'
#!/bin/bash
export UV_THREADPOOL_SIZE=4
exec /opt/alt/alt-nodejs20/root/usr/bin/node --max-old-space-size=512 "$@"
'@
$bodySh = "dir=" + [System.Uri]::EscapeDataString("/home/lmszeros/lms-frontend") + "&file=run_node.sh&content=" + [System.Uri]::EscapeDataString($sh)
curl.exe -k -s -b cookies.txt -d $bodySh "https://lms.zerosyntax.in:2083$token/execute/Fileman/save_file_content" | Out-Null
$chmodUrl = "https://lms.zerosyntax.in:2083$token/json-api/cpanel?cpanel_jsonapi_module=Fileman&cpanel_jsonapi_func=fileop&cpanel_jsonapi_apiversion=2&op=chmod&metadata=0755&sourcefiles=/home/lmszeros/lms-frontend/run_node.sh"
curl.exe -k -s -b cookies.txt $chmodUrl | Out-Null

Write-Host "3. Touching /home/lmszeros/backend/tmp/restart.txt..."
$now = (Get-Date).ToString()
$bodyRestart = "dir=" + [System.Uri]::EscapeDataString("/home/lmszeros/backend/tmp") + "&file=restart.txt&content=" + [System.Uri]::EscapeDataString($now)
curl.exe -k -s -b cookies.txt -d $bodyRestart "https://lms.zerosyntax.in:2083$token/execute/Fileman/save_file_content" | Out-Null

Write-Host "Configuration applied and backend restart triggered!"
