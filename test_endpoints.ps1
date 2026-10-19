$loginRes = curl.exe -k -s -X POST -H "Content-Type: application/json" -d "{\`"email\`":\`"student@lms.com\`",\`"password\`":\`"password123\`"}" "https://api.lms.zerosyntax.in/auth/login" | ConvertFrom-Json
$token = $loginRes.data.accessToken
Write-Host "Obtained token: $($token.Substring(0, 20))..."

Write-Host "1. Testing GET /auth/me"
$authMe = curl.exe -k -s -H "Authorization: Bearer $token" "https://api.lms.zerosyntax.in/auth/me"
Write-Host "Response:" $authMe

Write-Host "2. Testing GET /users/me"
$usersMe = curl.exe -k -s -H "Authorization: Bearer $token" "https://api.lms.zerosyntax.in/users/me"
Write-Host "Response:" $usersMe

Write-Host "3. Testing GET /live-class/my?todayOnly=true"
$liveClass = curl.exe -k -s -H "Authorization: Bearer $token" "https://api.lms.zerosyntax.in/live-class/my?todayOnly=true"
Write-Host "Response:" $liveClass
