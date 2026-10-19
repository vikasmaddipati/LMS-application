$loginRes = curl.exe -k -s -c cookies.txt -d "user=lmszeros&pass=-6Y7)mWfq5KY8p" "https://lms.zerosyntax.in:2083/login/?login_only=1" | ConvertFrom-Json
$token = $loginRes.security_token

# 1. Temporarily disable backend Passenger in public_html/api/.htaccess
$emptyApiHt = @"
# Backend temporarily paused
"@
$bodyApiHt = "dir=" + [System.Uri]::EscapeDataString("/home/lmszeros/public_html/api") + "&file=.htaccess&content=" + [System.Uri]::EscapeDataString($emptyApiHt)
curl.exe -k -s -b cookies.txt -d $bodyApiHt "https://lms.zerosyntax.in:2083$token/execute/Fileman/save_file_content" | Out-Null
Write-Host "Disabled backend Passenger."

# 2. Put process.exit(0) at line 1 of backend/server.js so running backend process exits when pinged
$exitServerJs = @"
process.exit(0);
"@
$bodyBeSrv = "dir=" + [System.Uri]::EscapeDataString("/home/lmszeros/backend") + "&file=server.js&content=" + [System.Uri]::EscapeDataString($exitServerJs)
curl.exe -k -s -b cookies.txt -d $bodyBeSrv "https://lms.zerosyntax.in:2083$token/execute/Fileman/save_file_content" | Out-Null
Write-Host "Saved process.exit in backend/server.js."

# Touch backend/tmp/restart.txt
$now = (Get-Date).ToString()
$bodyBeRestart = "dir=" + [System.Uri]::EscapeDataString("/home/lmszeros/backend/tmp") + "&file=restart.txt&content=" + [System.Uri]::EscapeDataString($now)
curl.exe -k -s -b cookies.txt -d $bodyBeRestart "https://lms.zerosyntax.in:2083$token/execute/Fileman/save_file_content" | Out-Null

# Clear frontend stderr.log
$bodyStderr = "dir=" + [System.Uri]::EscapeDataString("/home/lmszeros/lms-frontend") + "&file=stderr.log&content=" + [System.Uri]::EscapeDataString("")
curl.exe -k -s -b cookies.txt -d $bodyStderr "https://lms.zerosyntax.in:2083$token/execute/Fileman/save_file_content" | Out-Null

# Touch frontend restart.txt
$bodyFeRestart = "dir=" + [System.Uri]::EscapeDataString("/home/lmszeros/lms-frontend/tmp") + "&file=restart.txt&content=" + [System.Uri]::EscapeDataString($now)
curl.exe -k -s -b cookies.txt -d $bodyFeRestart "https://lms.zerosyntax.in:2083$token/execute/Fileman/save_file_content" | Out-Null
Write-Host "Triggered frontend restart with backend paused."
