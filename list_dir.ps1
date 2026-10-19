param([string]$dir = "/home/lmszeros/public_html/student")
$loginRes = curl.exe -k -s -c cookies.txt -d "user=lmszeros&pass=-6Y7)mWfq5KY8p" "https://lms.zerosyntax.in:2083/login/?login_only=1" | ConvertFrom-Json
$token = $loginRes.security_token
$res = curl.exe -k -s -b cookies.txt "https://lms.zerosyntax.in:2083$token/execute/Fileman/list_files?dir=$([System.Uri]::EscapeDataString($dir))" | ConvertFrom-Json
$res.data | ForEach-Object { "$($_.file) ($($_.type))" }
