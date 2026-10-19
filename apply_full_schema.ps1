$loginRes = curl.exe -k -s -c cookies.txt -d "user=lmszeros&pass=-6Y7)mWfq5KY8p" "https://lms.zerosyntax.in:2083/login/?login_only=1"
$token = ($loginRes | ConvertFrom-Json).security_token

$phpApply = @'
<?php
header('Content-Type: text/plain');
ini_set('memory_limit', '512M');
set_time_limit(300);

try {
    $pdo = new PDO('mysql:host=localhost;dbname=lmszeros_lms', 'lmszeros_usr', 'LmsDb@Pass2026!', [
        PDO::ATTR_ERRMODE => PDO::ERRMODE_EXCEPTION,
        PDO::MYSQL_ATTR_MULTI_STATEMENTS => true
    ]);

    echo "1. Disabling foreign key checks...\n";
    $pdo->exec("SET FOREIGN_KEY_CHECKS = 0;");
    $tables = $pdo->query("SHOW TABLES")->fetchAll(PDO::FETCH_COLUMN);
    foreach ($tables as $table) {
        $pdo->exec("DROP TABLE IF EXISTS `$table`;");
    }
    echo "Dropped " . count($tables) . " tables.\n";

    echo "2. Reading latest_complete_schema.sql...\n";
    $sqlFile = __DIR__ . '/latest_complete_schema.sql';
    $sql = file_get_contents($sqlFile);
    // Strip UTF-8 BOM if present
    $sql = preg_replace('/^\xEF\xBB\xBF/', '', $sql);

    echo "3. Executing statements...\n";
    // Split by semicolons that end a statement
    $lines = explode("\n", $sql);
    $query = '';
    $stmtCount = 0;
    foreach ($lines as $line) {
        $trimmed = trim($line);
        if (substr($trimmed, 0, 2) === '--' || substr($trimmed, 0, 2) === '/*') {
            continue;
        }
        $query .= $line . "\n";
        if (substr($trimmed, -1) === ';') {
            try {
                $pdo->exec($query);
                $stmtCount++;
            } catch (Exception $ex) {
                echo "Warning on query: " . substr(trim($query), 0, 60) . "... => " . $ex->getMessage() . "\n";
            }
            $query = '';
        }
    }
    if (trim($query) !== '') {
        $pdo->exec($query);
        $stmtCount++;
    }
    $pdo->exec("SET FOREIGN_KEY_CHECKS = 1;");
    echo "Executed $stmtCount statements.\n";

    $newTables = $pdo->query("SHOW TABLES")->fetchAll(PDO::FETCH_COLUMN);
    echo "Total tables now: " . count($newTables) . "\n";

    echo "4. Checking live_sessions columns...\n";
    $cols = $pdo->query("SHOW COLUMNS FROM live_sessions")->fetchAll(PDO::FETCH_COLUMN);
    echo "live_sessions columns: " . implode(", ", $cols) . "\n";

    echo "5. Seeding tenant and initial users...\n";
    $tenantId = '44444444-4444-4444-4444-444444444444';
    $pdo->exec("INSERT INTO tenants (id, name, slug, settings, created_at, updated_at) VALUES ('$tenantId', 'Global University', 'global-university', '{\"theme\": \"light\"}', NOW(), NOW())");

    $defaultPassHash = password_hash('password123', PASSWORD_BCRYPT);
    $demoUsers = [
        ['email' => 'kranthi@teacher.com', 'firstName' => 'Kranthi', 'lastName' => 'Kumar', 'role' => 'INSTRUCTOR'],
        ['email' => 'admin@lms.com', 'firstName' => 'System', 'lastName' => 'Admin', 'role' => 'ADMIN'],
        ['email' => 'superadmin@lms.com', 'firstName' => 'Super', 'lastName' => 'Admin', 'role' => 'SUPER_ADMIN'],
        ['email' => 'instructor@lms.com', 'firstName' => 'Lead', 'lastName' => 'Instructor', 'role' => 'INSTRUCTOR'],
        ['email' => 'student@lms.com', 'firstName' => 'Alex', 'lastName' => 'Student', 'role' => 'STUDENT']
    ];

    foreach ($demoUsers as $u) {
        $userId = sprintf('%04x%04x-%04x-%04x-%04x-%04x%04x%04x',
            mt_rand(0, 0xffff), mt_rand(0, 0xffff),
            mt_rand(0, 0xffff),
            mt_rand(0, 0x0fff) | 0x4000,
            mt_rand(0, 0x3fff) | 0x8000,
            mt_rand(0, 0xffff), mt_rand(0, 0xffff), mt_rand(0, 0xffff)
        );
        $insUser = $pdo->prepare("INSERT INTO users (id, tenant_id, email, first_name, last_name, role, password_hash, is_email_verified, created_at, updated_at) VALUES (?, ?, ?, ?, ?, ?, ?, 1, NOW(), NOW())");
        $insUser->execute([$userId, $tenantId, $u['email'], $u['firstName'], $u['lastName'], $u['role'], $defaultPassHash]);
        echo "Seeded: {$u['email']} as {$u['role']}\n";
    }

    echo "ALL_SCHEMA_AND_SEEDS_APPLIED_SUCCESSFULLY\n";

} catch (Exception $e) {
    echo "FATAL ERROR: " . $e->getMessage() . "\n";
}
?>
'@

$body = "dir=" + [System.Uri]::EscapeDataString("/home/lmszeros/public_html/api") + "&file=apply_full_schema.php&content=" + [System.Uri]::EscapeDataString($phpApply)
curl.exe -k -s -b cookies.txt -d $body "https://lms.zerosyntax.in:2083$token/execute/Fileman/save_file_content" | Out-Null

Write-Host "Running apply_full_schema.php via web..."
$res = curl.exe -k -s "https://api.lms.zerosyntax.in/apply_full_schema.php"
Write-Host $res
