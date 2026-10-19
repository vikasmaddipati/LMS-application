$loginRes = curl.exe -k -s -c cookies.txt -d "user=lmszeros&pass=-6Y7)mWfq5KY8p" "https://lms.zerosyntax.in:2083/login/?login_only=1"
$token = ($loginRes | ConvertFrom-Json).security_token
$files = curl.exe -k -s -b cookies.txt "https://lms.zerosyntax.in:2083$token/execute/Fileman/list_files?dir=/home/lmszeros/lms-frontend/.next" | ConvertFrom-Json
$files.data | Select-Object file, type, size | Format-Table -AutoSize
