$loginRes = curl.exe -k -s -c cookies.txt -d "user=lmszeros&pass=-6Y7)mWfq5KY8p" "https://lms.zerosyntax.in:2083/login/?login_only=1" | ConvertFrom-Json
$token = $loginRes.security_token

$paths = @(
    "/frontend/jupiter/lveversion/addon_lvemanager.cgi?cgiaction=knockKnock",
    "/frontend/jupiter/addon_lvemanager.cgi?cgiaction=knockKnock",
    "/3rdparty/cloudlinux/addon_lvemanager.cgi?cgiaction=knockKnock"
)

foreach ($p in $paths) {
    $r = curl.exe -k -s -b cookies.txt "https://lms.zerosyntax.in:2083$token$p"
    Write-Host "$p => $r"
}
