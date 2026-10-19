$loginRes = curl.exe -k -s -c cookies.txt -d "user=lmszeros&pass=-6Y7)mWfq5KY8p" "https://lms.zerosyntax.in:2083/login/?login_only=1" | ConvertFrom-Json
$token = $loginRes.security_token
$res = curl.exe -k -s -b cookies.txt "https://lms.zerosyntax.in:2083$token/execute/Fileman/get_file_content?dir=/home/lmszeros/backend&file=stderr.log" | ConvertFrom-Json
$lines = $res.data.content.Split("`n")
Write-Host "Total lines: $($lines.Count)"

$matches = $lines | Select-String -Pattern "Nest|Prisma|Database|Error|Login|Exception|mysql|connect"
Write-Host "Found $($matches.Count) matches."
$matches | Select-Object -Last 30 | ForEach-Object { Write-Host $_ }
