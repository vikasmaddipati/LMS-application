$loginRes = curl.exe -k -s -c cookies.txt -d "user=lmszeros&pass=-6Y7)mWfq5KY8p" "https://lms.zerosyntax.in:2083/login/?login_only=1" | ConvertFrom-Json
$token = $loginRes.security_token

# Remove cron
$cronUrl = "https://lms.zerosyntax.in:2083$token/json-api/cpanel?cpanel_jsonapi_module=Cron&cpanel_jsonapi_func=remove_line&cpanel_jsonapi_apiversion=2&linekey=2227994202"
$res = curl.exe -k -s -b cookies.txt $cronUrl | ConvertFrom-Json
Write-Host "Removed cron: $($res.cpanelresult.data[0].statusmsg)"

# Read ps_output.txt
$psOut = curl.exe -k -s -b cookies.txt "https://lms.zerosyntax.in:2083$token/execute/Fileman/get_file_content?dir=/home/lmszeros&file=ps_output.txt" | ConvertFrom-Json
Write-Host "=== ps_output.txt ==="
Write-Host ($psOut.data.content)
