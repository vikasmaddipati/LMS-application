$loginRes = curl.exe -k -s -c cookies.txt -d "user=lmszeros&pass=-6Y7)mWfq5KY8p" "https://lms.zerosyntax.in:2083/login/?login_only=1" | ConvertFrom-Json
$token = $loginRes.security_token

# 1. Update node-selector.json to production
$selectorContent = @'
{
    "lms-frontend": {
        "app_mode": "production",
        "app_status": "started",
        "app_uri": "",
        "config_files": [],
        "domain": "lms.zerosyntax.in",
        "env_vars": {},
        "nodejs_version": "20",
        "startup_file": "server.js"
    }
}
'@

$saveSelector = "dir=" + [System.Uri]::EscapeDataString("/home/lmszeros/.cl.selector") + "&file=node-selector.json&content=" + [System.Uri]::EscapeDataString($selectorContent)
$res1 = curl.exe -k -s -b cookies.txt -d $saveSelector "https://lms.zerosyntax.in:2083$token/execute/Fileman/save_file_content" | ConvertFrom-Json
Write-Host "Updated node-selector.json:" ($res1.status)

# 2. Touch restart in /home/lmszeros/lms-frontend/tmp
curl.exe -k -s -b cookies.txt "https://lms.zerosyntax.in:2083$token/execute/Fileman/mkdir?path=/home/lmszeros/lms-frontend/tmp" | Out-Null
$now = (Get-Date).ToString()
$restartBody1 = "dir=" + [System.Uri]::EscapeDataString("/home/lmszeros/lms-frontend/tmp") + "&file=restart.txt&content=" + [System.Uri]::EscapeDataString($now)
curl.exe -k -s -b cookies.txt -d $restartBody1 "https://lms.zerosyntax.in:2083$token/execute/Fileman/save_file_content" | Out-Null

# 3. Touch restart in /home/lmszeros/public_html/tmp
curl.exe -k -s -b cookies.txt "https://lms.zerosyntax.in:2083$token/execute/Fileman/mkdir?path=/home/lmszeros/public_html/tmp" | Out-Null
$restartBody2 = "dir=" + [System.Uri]::EscapeDataString("/home/lmszeros/public_html/tmp") + "&file=restart.txt&content=" + [System.Uri]::EscapeDataString($now)
curl.exe -k -s -b cookies.txt -d $restartBody2 "https://lms.zerosyntax.in:2083$token/execute/Fileman/save_file_content" | Out-Null

Write-Host "Touched all restart.txt triggers."
