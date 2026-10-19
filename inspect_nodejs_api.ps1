$loginRes = curl.exe -k -s -c cookies.txt -d "user=lmszeros&pass=-6Y7)mWfq5KY8p" "https://lms.zerosyntax.in:2083/login/?login_only=1"
$token = ($loginRes | ConvertFrom-Json).security_token

# Let's inspect the nodejs selector cPanel page or API
$page = curl.exe -k -s -b cookies.txt "https://lms.zerosyntax.in:2083$token/frontend/jupiter/nodejs/index.live.lat"
if ($page -match "cpanel_jsonapi_module=([a-zA-Z0-9_]+)") {
    Write-Host "Matched API module:" $matches[1]
} else {
    Write-Host "No direct match, inspecting page scripts..."
    [regex]::Matches($page, 'action=([a-zA-Z0-9_]+)') | ForEach-Object { Write-Host $_.Value }
}
