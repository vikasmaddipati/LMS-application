$loginRes = curl.exe -k -s -c cookies.txt -d "user=lmszeros&pass=-6Y7)mWfq5KY8p" "https://lms.zerosyntax.in:2083/login/?login_only=1" | ConvertFrom-Json
$token = $loginRes.security_token

Write-Host "1. Updating node-selector.json..."
$json = @'
{
    "backend": {
        "app_mode": "production",
        "app_status": "started",
        "app_uri": "",
        "config_files": [],
        "domain": "api.lms.zerosyntax.in",
        "env_vars": {
            "UV_THREADPOOL_SIZE": "1",
            "TOKIO_WORKER_THREADS": "1",
            "RAYON_NUM_THREADS": "1"
        },
        "nodejs_version": "20",
        "startup_file": "server.js"
    }
}
'@
$bodyJson = "dir=" + [System.Uri]::EscapeDataString("/home/lmszeros/.cl.selector") + "&file=node-selector.json&content=" + [System.Uri]::EscapeDataString($json)
curl.exe -k -s -b cookies.txt -d $bodyJson "https://lms.zerosyntax.in:2083$token/execute/Fileman/save_file_content" | Out-Null

Write-Host "2. Updating public_html/api/.htaccess..."
$apiHt = @'
# DO NOT REMOVE. CLOUDLINUX PASSENGER CONFIGURATION BEGIN
PassengerAppRoot "/home/lmszeros/backend"
PassengerBaseURI "/"
PassengerNodejs "/home/lmszeros/nodevenv/backend/20/bin/node"
PassengerAppType node
PassengerStartupFile server.js
PassengerAppEnv production
# DO NOT REMOVE. CLOUDLINUX PASSENGER CONFIGURATION END

RewriteEngine On
RewriteCond %{HTTP_HOST} ^lms\.zerosyntax\.in$ [NC]
RewriteRule ^(.*)$ https://api.lms.zerosyntax.in/$1 [R=307,L]
'@
$bodyApiHt = "dir=" + [System.Uri]::EscapeDataString("/home/lmszeros/public_html/api") + "&file=.htaccess&content=" + [System.Uri]::EscapeDataString($apiHt)
curl.exe -k -s -b cookies.txt -d $bodyApiHt "https://lms.zerosyntax.in:2083$token/execute/Fileman/save_file_content" | Out-Null

Write-Host "3. Resetting stderr.log and touching restart.txt..."
$bodyStderr = "dir=" + [System.Uri]::EscapeDataString("/home/lmszeros/backend") + "&file=stderr.log&content=" + [System.Uri]::EscapeDataString("")
curl.exe -k -s -b cookies.txt -d $bodyStderr "https://lms.zerosyntax.in:2083$token/execute/Fileman/save_file_content" | Out-Null

$now = (Get-Date).ToString()
$bodyRestart = "dir=" + [System.Uri]::EscapeDataString("/home/lmszeros/backend/tmp") + "&file=restart.txt&content=" + [System.Uri]::EscapeDataString($now)
curl.exe -k -s -b cookies.txt -d $bodyRestart "https://lms.zerosyntax.in:2083$token/execute/Fileman/save_file_content" | Out-Null

Write-Host "REGISTERED_BACKEND_APP_SUCCESSFULLY"
