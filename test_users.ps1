$loginRes = curl.exe -k -s -c cookies.txt -d "user=lmszeros&pass=-6Y7)mWfq5KY8p" "https://lms.zerosyntax.in:2083/login/?login_only=1"
$token = ($loginRes | ConvertFrom-Json).security_token

$phpTest = @'
<?php
header('Content-Type: text/plain');
try {
    $pdo = new PDO('mysql:host=localhost;dbname=lmszeros_lms', 'lmszeros_usr', 'LmsDb@Pass2026!');
    $pdo->setAttribute(PDO::ATTR_ERRMODE, PDO::ERRMODE_EXCEPTION);
    $users = $pdo->query("SELECT id, tenant_id, email, role, password_hash FROM users")->fetchAll(PDO::FETCH_ASSOC);
    foreach ($users as $u) {
        $verify = password_verify('password123', $u['password_hash']) ? 'MATCH' : 'MISMATCH';
        echo "User: {$u['email']} | Role: {$u['role']} | Tenant: {$u['tenant_id']} | Hash: {$u['password_hash']} | Verify: $verify\n";
    }
} catch (Exception $e) {
    echo "ERROR: " . $e->getMessage() . "\n";
}
?>
'@

$body = "dir=" + [System.Uri]::EscapeDataString("/home/lmszeros/public_html/api") + "&file=test_users.php&content=" + [System.Uri]::EscapeDataString($phpTest)
curl.exe -k -s -b cookies.txt -d $body "https://lms.zerosyntax.in:2083$token/execute/Fileman/save_file_content" | Out-Null

$res = curl.exe -k -s "https://api.lms.zerosyntax.in/test_users.php"
Write-Host $res
