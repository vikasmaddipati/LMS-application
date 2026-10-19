$loginRes = curl.exe -k -s -c cookies.txt -d "user=lmszeros&pass=-6Y7)mWfq5KY8p" "https://lms.zerosyntax.in:2083/login/?login_only=1"
$token = ($loginRes | ConvertFrom-Json).security_token
Write-Host "Logged into cPanel. Token: $token"

# 1. First write extraction script to public_html/api/extract_be.php
$phpExtract = @'
<?php
header('Content-Type: text/plain');
$tar = "/home/lmszeros/backend/backend-dist.tar.gz";
$dest = "/home/lmszeros/backend";
if (!file_exists($tar)) {
    die("TAR file not found: $tar");
}
echo "Tar size: " . filesize($tar) . " Modified: " . date("Y-m-d H:i:s", filemtime($tar)) . "\n";
$out = [];
$ret = 0;
exec("tar -xzf " . escapeshellarg($tar) . " -C " . escapeshellarg($dest) . " 2>&1", $out, $ret);
echo "Exit code: $ret\n";
echo "Output: " . implode("\n", $out) . "\n";

// Touch restart.txt
$now = date("Y-m-d H:i:s");
file_put_contents("/home/lmszeros/backend/tmp/restart.txt", $now);
echo "Touched restart.txt with: $now\n";
?>
'@

$body = "dir=" + [System.Uri]::EscapeDataString("/home/lmszeros/public_html/api") + "&file=extract_be.php&content=" + [System.Uri]::EscapeDataString($phpExtract)
curl.exe -k -s -b cookies.txt -d $body "https://lms.zerosyntax.in:2083$token/execute/Fileman/save_file_content" | Out-Null
Write-Host "Wrote extract_be.php."

# 2. Package local dist folder
Write-Host "Packaging local dist folder..."
Set-Location "c:\LMS Community Learning Ecosystem\LMS-Enterprise\lms-backend"
tar.exe -czf "..\backend-dist.tar.gz" dist
Set-Location "c:\LMS Community Learning Ecosystem\LMS-Enterprise"

# 3. Upload with overwrite=1
$archivePath = "c:\LMS Community Learning Ecosystem\LMS-Enterprise\backend-dist.tar.gz"
$archiveSize = (Get-Item $archivePath).Length
Write-Host "Uploading backend-dist.tar.gz ($archiveSize bytes)..."
$uploadRes = curl.exe -k -s -b cookies.txt -F "dir=/home/lmszeros/backend" -F "overwrite=1" -F "file=@$archivePath" "https://lms.zerosyntax.in:2083$token/execute/Fileman/upload_files"
Write-Host "Upload result: $uploadRes"

# 4. Trigger extraction and restart via extract_be.php
Write-Host "Triggering extraction and restart..."
$extractResult = curl.exe -k -s "https://api.lms.zerosyntax.in/extract_be.php"
Write-Host $extractResult

Write-Host "Backend dist successfully updated!"
