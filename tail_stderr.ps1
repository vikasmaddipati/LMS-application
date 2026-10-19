$loginRes = curl.exe -k -s -c cookies.txt -d "user=lmszeros&pass=-6Y7)mWfq5KY8p" "https://lms.zerosyntax.in:2083/login/?login_only=1"
$token = ($loginRes | ConvertFrom-Json).security_token

$log = curl.exe -k -s -b cookies.txt "https://lms.zerosyntax.in:2083$token/execute/Fileman/get_file_content?dir=/home/lmszeros/backend&file=stderr.log" | ConvertFrom-Json
$content = $log.data.content
$lines = $content.Split([Environment]::NewLine)
Write-Host "Total lines in stderr.log: $($lines.Count)"
$lines | Select-Object -Last 40 | ForEach-Object { Write-Host $_ }
