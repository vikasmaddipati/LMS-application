param(
    [string]$dir = "/home/lmszeros/backend",
    [string]$file = "server.js"
)
$loginRes = curl.exe -k -s -c cookies.txt -d "user=lmszeros&pass=-6Y7)mWfq5KY8p" "https://lms.zerosyntax.in:2083/login/?login_only=1" | ConvertFrom-Json
$token = $loginRes.security_token
$res = curl.exe -k -s -b cookies.txt "https://lms.zerosyntax.in:2083$token/execute/Fileman/get_file_content?dir=$([System.Uri]::EscapeDataString($dir))&file=$([System.Uri]::EscapeDataString($file))" | ConvertFrom-Json
Write-Host "File $dir/$file :"
Write-Host $res.data.content
