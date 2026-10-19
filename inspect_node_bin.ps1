$loginRes = curl.exe -k -s -c cookies.txt -d "user=lmszeros&pass=-6Y7)mWfq5KY8p" "https://lms.zerosyntax.in:2083/login/?login_only=1" | ConvertFrom-Json
$token = $loginRes.security_token
$files = curl.exe -k -s -b cookies.txt "https://lms.zerosyntax.in:2083$token/execute/Fileman/list_files?dir=/home/lmszeros/nodevenv/lms-frontend/20/bin" | ConvertFrom-Json
$files.data | Select-Object file, type, size | Format-Table -AutoSize

$nodeFile = curl.exe -k -s -b cookies.txt "https://lms.zerosyntax.in:2083$token/execute/Fileman/get_file_content?dir=/home/lmszeros/nodevenv/lms-frontend/20/bin&file=node" | ConvertFrom-Json
Write-Host "node content or first 200 chars:"
Write-Host ($nodeFile.data.content | Select-Object -First 20)
