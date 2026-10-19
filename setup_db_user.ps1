$loginRes = curl.exe -k -s -c cookies.txt -d "user=lmszeros&pass=-6Y7)mWfq5KY8p" "https://lms.zerosyntax.in:2083/login/?login_only=1"
$token = ($loginRes | ConvertFrom-Json).security_token

$dbPass = "LmsDb@Pass2026!"
$createUser = curl.exe -k -s -b cookies.txt "https://lms.zerosyntax.in:2083$token/execute/Mysql/create_user?name=lmszeros_usr&password=$([System.Uri]::EscapeDataString($dbPass))" | ConvertFrom-Json
Write-Host "Create User result:" ($createUser | ConvertTo-Json -Depth 4)

$grant = curl.exe -k -s -b cookies.txt "https://lms.zerosyntax.in:2083$token/execute/Mysql/set_privileges_on_database?user=lmszeros_usr&database=lmszeros_lms&privileges=ALL%20PRIVILEGES" | ConvertFrom-Json
Write-Host "Grant result:" ($grant | ConvertTo-Json -Depth 4)
