$loginRes = curl.exe -k -s -c cookies.txt -d "user=lmszeros&pass=-6Y7)mWfq5KY8p" "https://lms.zerosyntax.in:2083/login/?login_only=1"
$token = ($loginRes | ConvertFrom-Json).security_token

$filesToRemove = @("latest_complete_schema.sql", "apply_full_schema.php", "check_db.php")
foreach ($f in $filesToRemove) {
    curl.exe -k -s -b cookies.txt "https://lms.zerosyntax.in:2083$token/json-api/cpanel?cpanel_jsonapi_module=Fileman&cpanel_jsonapi_func=fileop&cpanel_jsonapi_apiversion=2&op=unlink&sourcefiles=/home/lmszeros/public_html/api/$f" | Out-Null
}
Write-Host "Cleaned up migration files from public_html/api."
