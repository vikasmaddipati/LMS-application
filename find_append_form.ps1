$loginRes = curl.exe -k -s -c cookies.txt -d "user=lmszeros&pass=-6Y7)mWfq5KY8p" "https://lms.zerosyntax.in:2083/login/?login_only=1" | ConvertFrom-Json
$token = $loginRes.security_token

$bundle = curl.exe -k -s -b cookies.txt "https://lms.zerosyntax.in:2083$token/3rdparty/cloudlinux/assets/static/nodejs_selector.bundle.min.js"
$idx = $bundle.IndexOf("appendFormData")
while ($idx -ge 0) {
    $start = [Math]::Max(0, $idx - 100)
    $len = [Math]::Min(350, $bundle.Length - $start)
    Write-Host "--- MATCH AT $idx ---"
    Write-Host $bundle.Substring($start, $len)
    $idx = $bundle.IndexOf("appendFormData", $idx + 1)
}
