$loginRes = curl.exe -k -s -c cookies.txt -d "user=lmszeros&pass=-6Y7)mWfq5KY8p" "https://lms.zerosyntax.in:2083/login/?login_only=1"
$token = ($loginRes | ConvertFrom-Json).security_token

$phpUpdate = @'
<?php
header('Content-Type: text/plain');
try {
    $pdo = new PDO('mysql:host=localhost;dbname=lmszeros_lms', 'lmszeros_usr', 'LmsDb@Pass2026!');
    $pdo->setAttribute(PDO::ATTR_ERRMODE, PDO::ERRMODE_EXCEPTION);
    $nodeHash = '$2b$10$FQry72NPOvQlkCwJaymHU.gxlVB0I7BOYLzNOx6cGPxNvlTeOgO8.';
    $stmt = $pdo->prepare("UPDATE users SET password_hash = ?");
    $stmt->execute([$nodeHash]);
    echo "Updated " . $stmt->rowCount() . " users with valid Node bcrypt hash.\n";
} catch (Exception $e) {
    echo "ERROR: " . $e->getMessage() . "\n";
}
?>
'@

$body = "dir=" + [System.Uri]::EscapeDataString("/home/lmszeros/public_html/api") + "&file=update_pass.php&content=" + [System.Uri]::EscapeDataString($phpUpdate)
curl.exe -k -s -b cookies.txt -d $body "https://lms.zerosyntax.in:2083$token/execute/Fileman/save_file_content" | Out-Null

$res = curl.exe -k -s "https://api.lms.zerosyntax.in/update_pass.php"
Write-Host $res

curl.exe -k -s -b cookies.txt "https://lms.zerosyntax.in:2083$token/json-api/cpanel?cpanel_jsonapi_module=Fileman&cpanel_jsonapi_func=fileop&cpanel_jsonapi_apiversion=2&op=unlink&sourcefiles=/home/lmszeros/public_html/api/update_pass.php" | Out-Null
