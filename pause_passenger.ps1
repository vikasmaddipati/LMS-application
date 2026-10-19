$loginRes = curl.exe -k -s -c cookies.txt -d "user=lmszeros&pass=-6Y7)mWfq5KY8p" "https://lms.zerosyntax.in:2083/login/?login_only=1" | ConvertFrom-Json
$token = $loginRes.security_token

$apiHt = @'
# Passenger temporarily paused
RewriteEngine On
RewriteCond %{HTTP_HOST} ^lms\.zerosyntax\.in$ [NC]
RewriteRule ^(.*)$ https://api.lms.zerosyntax.in/$1 [R=307,L]
'@
$bodyApiHt = "dir=" + [System.Uri]::EscapeDataString("/home/lmszeros/public_html/api") + "&file=.htaccess&content=" + [System.Uri]::EscapeDataString($apiHt)
curl.exe -k -s -b cookies.txt -d $bodyApiHt "https://lms.zerosyntax.in:2083$token/execute/Fileman/save_file_content" | Out-Null
Write-Host "Paused Passenger in public_html/api/.htaccess"
