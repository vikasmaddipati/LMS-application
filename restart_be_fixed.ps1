$loginRes = curl.exe -k -s -c cookies.txt -d "user=lmszeros&pass=-6Y7)mWfq5KY8p" "https://lms.zerosyntax.in:2083/login/?login_only=1"
$token = ($loginRes | ConvertFrom-Json).security_token

# Create tmp folder in /home/lmszeros/backend
$mkdirRes = curl.exe -k -s -b cookies.txt "https://lms.zerosyntax.in:2083$token/execute/Fileman/mkdir?path=/home/lmszeros/backend/tmp" | ConvertFrom-Json
Write-Host "mkdir tmp result:" ($mkdirRes | ConvertTo-Json -Depth 2)

# Save restart.txt
$now = (Get-Date).ToString()
$restartBody = "dir=" + [System.Uri]::EscapeDataString("/home/lmszeros/backend/tmp") + "&file=restart.txt&content=" + [System.Uri]::EscapeDataString($now)
$saveRes = curl.exe -k -s -b cookies.txt -d $restartBody "https://lms.zerosyntax.in:2083$token/execute/Fileman/save_file_content" | ConvertFrom-Json
Write-Host "save restart.txt result:" ($saveRes | ConvertTo-Json -Depth 2)

# Also let's touch /home/lmszeros/public_html/api/tmp/restart.txt just in case Passenger checks the web root!
curl.exe -k -s -b cookies.txt "https://lms.zerosyntax.in:2083$token/execute/Fileman/mkdir?path=/home/lmszeros/public_html/api/tmp" | Out-Null
$apiRestart = "dir=" + [System.Uri]::EscapeDataString("/home/lmszeros/public_html/api/tmp") + "&file=restart.txt&content=" + [System.Uri]::EscapeDataString($now)
curl.exe -k -s -b cookies.txt -d $apiRestart "https://lms.zerosyntax.in:2083$token/execute/Fileman/save_file_content" | Out-Null
Write-Host "Touched both restart.txt"
