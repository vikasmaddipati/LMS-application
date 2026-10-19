$loginRes = curl.exe -k -s -c cookies.txt -d "user=lmszeros&pass=-6Y7)mWfq5KY8p" "https://lms.zerosyntax.in:2083/login/?login_only=1"
$token = ($loginRes | ConvertFrom-Json).security_token

$phpCheck = @'
<?php
header('Content-Type: text/plain');
try {
    $pdo = new PDO('mysql:host=localhost;dbname=lmszeros_lms', 'lmszeros_usr', 'LmsDb@Pass2026!');
    $pdo->setAttribute(PDO::ATTR_ERRMODE, PDO::ERRMODE_EXCEPTION);
    $tables = $pdo->query("SHOW TABLES")->fetchAll(PDO::FETCH_COLUMN);
    echo "Total tables: " . count($tables) . "\n";
    foreach ($tables as $t) {
        $count = $pdo->query("SELECT count(*) FROM `$t`")->fetchColumn();
        if ($count > 0) {
            echo "$t: $count rows\n";
        }
    }
} catch (Exception $e) {
    echo "ERROR: " . $e->getMessage() . "\n";
}
?>
'@

$body = "dir=" + [System.Uri]::EscapeDataString("/home/lmszeros/public_html/api") + "&file=check_db.php&content=" + [System.Uri]::EscapeDataString($phpCheck)
curl.exe -k -s -b cookies.txt -d $body "https://lms.zerosyntax.in:2083$token/execute/Fileman/save_file_content" | Out-Null

$res = curl.exe -k -s "https://api.lms.zerosyntax.in/check_db.php"
Write-Host "DB Status:"
Write-Host $res
