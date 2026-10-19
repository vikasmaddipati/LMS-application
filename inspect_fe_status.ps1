$loginRes = curl.exe -k -s -c cookies.txt -d "user=lmszeros&pass=-6Y7)mWfq5KY8p" "https://lms.zerosyntax.in:2083/login/?login_only=1" | ConvertFrom-Json
$token = $loginRes.security_token
$files = curl.exe -k -s -b cookies.txt "https://lms.zerosyntax.in:2083$token/execute/Fileman/list_files?dir=/home/lmszeros/lms-frontend" | ConvertFrom-Json
$files.data | Select-Object file, type, size | Format-Table -AutoSize

$stderr = curl.exe -k -s -b cookies.txt "https://lms.zerosyntax.in:2083$token/execute/Fileman/get_file_content?dir=/home/lmszeros/lms-frontend&file=stderr.log" | ConvertFrom-Json
if ($stderr.data.content) {
    Write-Host "stderr.log:"
    Write-Host ($stderr.data.content | Select-Object -Last 20)
}
