$loginRes = curl.exe -k -s -c cookies.txt -d "user=lmszeros&pass=-6Y7)mWfq5KY8p" "https://lms.zerosyntax.in:2083/login/?login_only=1"
$token = ($loginRes | ConvertFrom-Json).security_token

$phpRestart = @'
<?php
header('Content-Type: text/plain');

$paths = [
    '/home/lmszeros/backend/tmp',
    '/home/lmszeros/public_html/api/tmp'
];

foreach ($paths as $p) {
    if (!is_dir($p)) {
        mkdir($p, 0755, true);
        echo "Created dir: $p\n";
    }
    file_put_contents($p . '/restart.txt', time());
    echo "Touched: $p/restart.txt\n";
}

// Check running node processes
if (function_exists('exec')) {
    @exec('pgrep -f "backend/server.js"', $pids);
    if (!empty($pids)) {
        echo "Found running backend PIDs: " . implode(', ', $pids) . "\n";
        foreach ($pids as $pid) {
            posix_kill($pid, SIGTERM);
            echo "Killed PID: $pid\n";
        }
    } else {
        echo "No backend PID found via pgrep.\n";
    }
}

echo "RESTART_TRIGGERED_SUCCESSFULLY\n";
?>
'@

$body = "dir=" + [System.Uri]::EscapeDataString("/home/lmszeros/public_html/api") + "&file=trigger_restart.php&content=" + [System.Uri]::EscapeDataString($phpRestart)
curl.exe -k -s -b cookies.txt -d $body "https://lms.zerosyntax.in:2083$token/execute/Fileman/save_file_content" | Out-Null

$res = curl.exe -k -s "https://api.lms.zerosyntax.in/trigger_restart.php"
Write-Host $res

# Clean up trigger_restart.php
curl.exe -k -s -b cookies.txt "https://lms.zerosyntax.in:2083$token/json-api/cpanel?cpanel_jsonapi_module=Fileman&cpanel_jsonapi_func=fileop&cpanel_jsonapi_apiversion=2&op=unlink&sourcefiles=/home/lmszeros/public_html/api/trigger_restart.php" | Out-Null
