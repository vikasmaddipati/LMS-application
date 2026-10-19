$loginRes = curl.exe -k -s -c cookies.txt -d "user=lmszeros&pass=-6Y7)mWfq5KY8p" "https://lms.zerosyntax.in:2083/login/?login_only=1" | ConvertFrom-Json
$token = $loginRes.security_token

$urls = @(
    "/frontend/jupiter/lvenodejssel/index.live.php",
    "/frontend/jupiter/lvenodejssel/index.live.lat",
    "/frontend/jupiter/clselector/index.live.php",
    "/frontend/jupiter/clselector/nodejs.live.php",
    "/frontend/jupiter/node_selector/index.live.php",
    "/frontend/jupiter/cloudlinux/index.live.php",
    "/plugins/nodejs/index.live.php",
    "/plugins/clselector/index.live.php"
)

foreach ($u in $urls) {
    $code = curl.exe -k -s -o nul -w "%{http_code}" -b cookies.txt "https://lms.zerosyntax.in:2083$token$u"
    Write-Host "$u => $code"
}
