$loginRes = curl.exe -k -s -c cookies.txt -d "user=lmszeros&pass=-6Y7)mWfq5KY8p" "https://lms.zerosyntax.in:2083/login/?login_only=1" | ConvertFrom-Json
$token = $loginRes.security_token

$page = curl.exe -k -s -b cookies.txt "https://lms.zerosyntax.in:2083$token/frontend/jupiter/lveversion/nodejs-selector.html.tt"
$inScript = $false
$scriptContent = ""
foreach ($line in $page) {
    if ($line -like "*<script*") {
        $inScript = $true
        $scriptContent = $line + "`n"
    } elseif ($line -like "*</script>*") {
        $inScript = $false
        $scriptContent += $line + "`n"
        if ($scriptContent -like "*cloudlinux*" -or $scriptContent -like "*mainAction*") {
            Write-Host "=== MATCHED SCRIPT ==="
            Write-Host $scriptContent
        }
        $scriptContent = ""
    } elseif ($inScript) {
        $scriptContent += $line + "`n"
    }
}
