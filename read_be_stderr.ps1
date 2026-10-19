$loginRes = curl.exe -k -s -c cookies.txt -d "user=lmszeros&pass=-6Y7)mWfq5KY8p" "https://lms.zerosyntax.in:2083/login/?login_only=1"
$token = ($loginRes | ConvertFrom-Json).security_token

$log = curl.exe -k -s -b cookies.txt "https://lms.zerosyntax.in:2083$token/execute/Fileman/get_file_content?dir=/home/lmszeros/backend&file=stderr.log" | ConvertFrom-Json
Write-Host "stderr.log:"
Write-Host $log.data.content
