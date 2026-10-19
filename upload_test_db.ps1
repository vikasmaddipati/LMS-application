$loginRes = curl.exe -k -s -c cookies.txt -d "user=lmszeros&pass=-6Y7)mWfq5KY8p" "https://lms.zerosyntax.in:2083/login/?login_only=1" | ConvertFrom-Json
$token = $loginRes.security_token

$php = @'
<?php
header('Content-Type: text/plain');
try {
    $pdo = new PDO('mysql:host=localhost;dbname=lmszeros_lms', 'lmszeros_usr', 'LmsDb@Pass2026!');
    $pdo->setAttribute(PDO::ATTR_ERRMODE, PDO::ERRMODE_EXCEPTION);
    $users = $pdo->query("SELECT id, email, role, first_name, last_name FROM users LIMIT 10")->fetchAll(PDO::FETCH_ASSOC);
    echo "USERS IN DB:\n";
    foreach ($users as $u) {
        echo "{$u['email']} | {$u['role']} | {$u['first_name']} {$u['last_name']}\n";
    }
} catch (Exception $e) {
    echo "ERROR: " . $e->getMessage() . "\n";
}
?>
'@

$body = "dir=" + [System.Uri]::EscapeDataString("/home/lmszeros/public_html") + "&file=test_db.php&content=" + [System.Uri]::EscapeDataString($php)
curl.exe -k -s -b cookies.txt -d $body "https://lms.zerosyntax.in:2083$token/execute/Fileman/save_file_content" | Out-Null
Write-Host "Uploaded test_db.php to public_html"
