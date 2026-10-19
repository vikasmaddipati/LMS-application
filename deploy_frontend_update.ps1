$loginRes = curl.exe -k -s -c cookies.txt -d "user=lmszeros&pass=-6Y7)mWfq5KY8p" "https://lms.zerosyntax.in:2083/login/?login_only=1"
$token = ($loginRes | ConvertFrom-Json).security_token
Write-Host "Logged into cPanel. Token: $token"

# 1. Write unpack script for static assets
$phpExtractStatic = @'
<?php
header('Content-Type: text/plain');
$tar = "/home/lmszeros/public_html/static-update.tar.gz";
$dest = "/home/lmszeros/public_html/_next";
if (!file_exists($tar)) {
    die("TAR file not found: $tar");
}
echo "Tar size: " . filesize($tar) . "\n";
$out = [];
$ret = 0;
exec("tar -xzf " . escapeshellarg($tar) . " -C " . escapeshellarg($dest) . " 2>&1", $out, $ret);
echo "Exit code: $ret\n";
echo "Output: " . implode("\n", $out) . "\n";
@unlink($tar);
echo "Cleaned up archive.\n";
?>
'@

$body = "dir=" + [System.Uri]::EscapeDataString("/home/lmszeros/public_html/api") + "&file=extract_static.php&content=" + [System.Uri]::EscapeDataString($phpExtractStatic)
curl.exe -k -s -b cookies.txt -d $body "https://lms.zerosyntax.in:2083$token/execute/Fileman/save_file_content" | Out-Null
Write-Host "Wrote extract_static.php."

# 2. Package and upload static-update.tar.gz
Write-Host "Packaging static assets..."
tar.exe -czf static-update.tar.gz -C lms-frontend/.next static
$archivePath = (Resolve-Path "static-update.tar.gz").Path
$archiveSize = (Get-Item $archivePath).Length
Write-Host "Uploading static-update.tar.gz ($archiveSize bytes)..."
$uploadRes = curl.exe -k -s -b cookies.txt -F "dir=/home/lmszeros/public_html" -F "overwrite=1" -F "file=@$archivePath" "https://lms.zerosyntax.in:2083$token/execute/Fileman/upload_files"
Write-Host "Upload result: $uploadRes"

# 3. Trigger extraction
Write-Host "Triggering extraction of static chunks..."
$extractResult = curl.exe -k -s "https://api.lms.zerosyntax.in/extract_static.php"
Write-Host $extractResult

# 4. Upload updated HTML and RSC files
$filesToUpload = @(
    @{ Dir = "/home/lmszeros/public_html/admin"; Src = "lms-frontend/.next/server/app/admin/tenants.html"; Dest = "tenants.html" },
    @{ Dir = "/home/lmszeros/public_html/admin"; Src = "lms-frontend/.next/server/app/admin/tenants.rsc"; Dest = "tenants.rsc" },
    @{ Dir = "/home/lmszeros/public_html/admin"; Src = "lms-frontend/.next/server/app/admin/organizations.html"; Dest = "organizations.html" },
    @{ Dir = "/home/lmszeros/public_html/admin"; Src = "lms-frontend/.next/server/app/admin/organizations.rsc"; Dest = "organizations.rsc" },
    @{ Dir = "/home/lmszeros/public_html"; Src = "lms-frontend/.next/server/app/super-admin.html"; Dest = "super-admin.html" },
    @{ Dir = "/home/lmszeros/public_html"; Src = "lms-frontend/.next/server/app/super-admin.rsc"; Dest = "super-admin.rsc" },
    @{ Dir = "/home/lmszeros/public_html"; Src = "lms-frontend/.next/server/app/tenant-management.html"; Dest = "tenant-management.html" },
    @{ Dir = "/home/lmszeros/public_html"; Src = "lms-frontend/.next/server/app/tenant-management.rsc"; Dest = "tenant-management.rsc" }
)

foreach ($f in $filesToUpload) {
    if (Test-Path $f.Src) {
        $content = Get-Content $f.Src -Raw
        $bodyFile = "dir=" + [System.Uri]::EscapeDataString($f.Dir) + "&file=" + [System.Uri]::EscapeDataString($f.Dest) + "&content=" + [System.Uri]::EscapeDataString($content)
        curl.exe -k -s -b cookies.txt -d $bodyFile "https://lms.zerosyntax.in:2083$token/execute/Fileman/save_file_content" | Out-Null
        Write-Host "Uploaded $($f.Dest) to $($f.Dir)"
    } else {
        Write-Host "File not found: $($f.Src)" -ForegroundColor Yellow
    }
}

Write-Host "Frontend update deployment complete!" -ForegroundColor Green
