$loginRes = curl.exe -k -s -c cookies.txt -d "user=lmszeros&pass=-6Y7)mWfq5KY8p" "https://lms.zerosyntax.in:2083/login/?login_only=1" | ConvertFrom-Json
$token = $loginRes.security_token

# Remove cron
$cronUrl = "https://lms.zerosyntax.in:2083$token/json-api/cpanel?cpanel_jsonapi_module=Cron&cpanel_jsonapi_func=remove_line&cpanel_jsonapi_apiversion=2&linekey=2420409787"
$res = curl.exe -k -s -b cookies.txt $cronUrl | ConvertFrom-Json
Write-Host "Removed cron: $($res.cpanelresult.data[0].statusmsg)"

# Check cron_test.txt
$t = curl.exe -k -s -b cookies.txt "https://lms.zerosyntax.in:2083$token/execute/Fileman/get_file_content?dir=/home/lmszeros&file=cron_test.txt" | ConvertFrom-Json
Write-Host "cron_test.txt content:"
Write-Host ($t.data.content)
