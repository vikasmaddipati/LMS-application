$loginRes = curl.exe -k -s -c cookies.txt -d "user=lmszeros&pass=-6Y7)mWfq5KY8p" "https://lms.zerosyntax.in:2083/login/?login_only=1" | ConvertFrom-Json
$token = $loginRes.security_token

$json = @'
{
    "lms-frontend": {
        "app_mode": "production",
        "app_status": "stopped",
        "app_uri": "",
        "config_files": [],
        "domain": "lms.zerosyntax.in",
        "env_vars": {},
        "nodejs_version": "20",
        "startup_file": "server.js"
    }
}
'@

$body = "dir=" + [System.Uri]::EscapeDataString("/home/lmszeros/.cl.selector") + "&file=node-selector.json&content=" + [System.Uri]::EscapeDataString($json)
curl.exe -k -s -b cookies.txt -d $body "https://lms.zerosyntax.in:2083$token/execute/Fileman/save_file_content" | Out-Null
Write-Host "Set lms-frontend status to stopped in node-selector.json"
