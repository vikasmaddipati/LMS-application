$frontendDir = "c:\LMS Community Learning Ecosystem\LMS-Enterprise\lms-frontend"
$appServerDir = "$frontendDir\.next\server\app"
$staging = "c:\LMS Community Learning Ecosystem\LMS-Enterprise\staging_public_html"

if (Test-Path $staging) { Remove-Item -Recurse -Force $staging }
New-Item -ItemType Directory -Path $staging -Force | Out-Null

Write-Host "1. Copying pre-rendered app files..."
Get-ChildItem -Path $appServerDir -Recurse | Where-Object { 
    $_.Extension -in @(".html", ".rsc", ".json", ".js") -or $_.PSIsContainer 
} | ForEach-Object {
    $rel = $_.FullName.Substring($appServerDir.Length)
    $dest = Join-Path $staging $rel
    if ($_.PSIsContainer) {
        if (-not (Test-Path $dest)) { New-Item -ItemType Directory -Path $dest -Force | Out-Null }
    } else {
        $parent = Split-Path $dest -Parent
        if (-not (Test-Path $parent)) { New-Item -ItemType Directory -Path $parent -Force | Out-Null }
        Copy-Item -Force $_.FullName $dest
    }
}

# Ensure favicon.ico directory from .next/server/app is immediately removed so it does not block public files
if (Test-Path "$staging\favicon.ico") {
    Remove-Item -Recurse -Force "$staging\favicon.ico"
}

Write-Host "2. Copying _next/static assets..."
$destStatic = Join-Path $staging "_next\static"
New-Item -ItemType Directory -Path $destStatic -Force | Out-Null
Copy-Item -Recurse -Force "$frontendDir\.next\static\*" $destStatic

Write-Host "3. Copying public assets..."
if (Test-Path "$frontendDir\public") {
    Copy-Item -Recurse -Force "$frontendDir\public\*" $staging
}

# Ensure valid favicon.ico binary exists in staging
Copy-Item -Force "$frontendDir\src\app\favicon.ico" "$staging\favicon.ico"

Write-Host "4. Writing .htaccess..."
$htaccessContent = @'
RewriteEngine On
RewriteBase /

# Set Content-Type for HTML
AddDefaultCharset UTF-8

# Cache static assets
<IfModule mod_expires.c>
  ExpiresActive On
  ExpiresByType text/css "access plus 1 year"
  ExpiresByType application/javascript "access plus 1 year"
  ExpiresByType image/svg+xml "access plus 1 year"
  ExpiresByType image/png "access plus 1 year"
  ExpiresByType image/jpeg "access plus 1 year"
  ExpiresByType image/x-icon "access plus 1 year"
</IfModule>

# Favicon handler
<Files "favicon.ico">
  ForceType image/x-icon
  Header set Content-Type "image/x-icon"
  Header set Cache-Control "public, max-age=86400"
</Files>

# Cache-Control: Disable caching for HTML and RSC files so browsers ALWAYS fetch the latest updates
<IfModule mod_headers.c>
  <FilesMatch "\.(html|htm|rsc)$">
    Header set Cache-Control "no-cache, no-store, must-revalidate, max-age=0"
    Header set Pragma "no-cache"
    Header set Expires "0"
  </FilesMatch>
</IfModule>

# Handle /favicon.ico with query parameters (e.g., ?favicon.2vob68tjqpejf.ico) or trailing slash
RewriteRule ^favicon\.ico(/.*)?$ /favicon.ico [L]

# 1. Redirect /api requests to NestJS backend on api.lms.zerosyntax.in
RewriteRule ^api/(.*)$ https://api.lms.zerosyntax.in/$1 [R=307,L]

# 2. Existing real file (e.g., .css, .js, images)
RewriteCond %{REQUEST_FILENAME} -f
RewriteRule ^ - [L]

# 3. Clean URL with trailing slash -> .html file (e.g. /student/profile/ -> /student/profile.html)
RewriteCond %{DOCUMENT_ROOT}/$1.html -f
RewriteRule ^(.*)/$ /$1.html [L]

# 4. Clean URL -> .html file (e.g. /student/profile -> /student/profile.html)
RewriteCond %{DOCUMENT_ROOT}/$1.html -f
RewriteRule ^(.*)$ /$1.html [L]

# 5. Clean URL inside folder -> folder/index.html
RewriteCond %{DOCUMENT_ROOT}/$1/index.html -f
RewriteRule ^(.*)$ /$1/index.html [L]

# 6. Existing directory with index
RewriteCond %{REQUEST_FILENAME} -d
RewriteRule ^ - [L]

# 7. Role and Dynamic Route specific fallbacks
# Student Marketplace Detail fallback
RewriteCond %{REQUEST_FILENAME} !-f
RewriteRule ^student/marketplace/.+ /student/marketplace/c1.html [L]

# Student Course Play fallback
RewriteCond %{REQUEST_FILENAME} !-f
RewriteRule ^student/courses/.+/play /student/courses/c1/play.html [L]

# Student Course Overview fallback
RewriteCond %{REQUEST_FILENAME} !-f
RewriteRule ^student/courses/.+ /student/courses/c1.html [L]

# Student Exam Play fallback
RewriteCond %{REQUEST_FILENAME} !-f
RewriteRule ^student/exam/.+/play /student/exam/t1/play.html [L]

# Student Webinars Live fallback
RewriteCond %{REQUEST_FILENAME} !-f
RewriteRule ^student/webinars/.+/live /student/webinars/w1/live.html [L]

# Student Webinars fallback
RewriteCond %{REQUEST_FILENAME} !-f
RewriteRule ^student/webinars/.+ /student/webinars/w1.html [L]

# Live Room fallback
RewriteCond %{REQUEST_FILENAME} !-f
RewriteRule ^student/live-room/.+ /student/live-room/room-basics.html [L]

# Live Class fallback
RewriteCond %{REQUEST_FILENAME} !-f
RewriteRule ^live-class/.+ /live-class/lms-room-1.html [L]

# Instructor Course Content fallback
RewriteCond %{REQUEST_FILENAME} !-f
RewriteRule ^instructor/courses/.+/content /instructor/courses/c1/content.html [L]

# Instructor Webinar Studio fallback
RewriteCond %{REQUEST_FILENAME} !-f
RewriteRule ^instructor/webinars/.+/studio /instructor/webinars/w1/studio.html [L]

# Instructor Webinar Detail fallback
RewriteCond %{REQUEST_FILENAME} !-f
RewriteRule ^instructor/webinars/.+ /instructor/webinars/w1.html [L]

# Entire /student section fallback to student dashboard
RewriteCond %{REQUEST_FILENAME} !-f
RewriteRule ^student(/.*)?$ /student.html [L]

# Entire /instructor section fallback to instructor dashboard
RewriteCond %{REQUEST_FILENAME} !-f
RewriteRule ^instructor(/.*)?$ /instructor.html [L]

# Entire /admin section fallback to admin dashboard
RewriteCond %{REQUEST_FILENAME} !-f
RewriteRule ^admin(/.*)?$ /admin.html [L]

# Entire /parent section fallback to parent dashboard
RewriteCond %{REQUEST_FILENAME} !-f
RewriteRule ^parent(/.*)?$ /parent.html [L]

# Entire /partner section fallback to partner dashboard
RewriteCond %{REQUEST_FILENAME} !-f
RewriteRule ^partner(/.*)?$ /partner.html [L]

# Entire /super-admin section fallback to super-admin dashboard
RewriteCond %{REQUEST_FILENAME} !-f
RewriteRule ^super-admin(/.*)?$ /super-admin.html [L]

# Entire /tenant-management section fallback
RewriteCond %{REQUEST_FILENAME} !-f
RewriteRule ^tenant-management(/.*)?$ /tenant-management.html [L]

# 8. Root SPA Fallback (only for unmapped routes)
RewriteCond %{REQUEST_FILENAME} !-f
RewriteRule ^(.*)$ /index.html [L]
'@
Set-Content -Path (Join-Path $staging ".htaccess") -Value $htaccessContent

Write-Host "5. Creating archive static-fe.tar.gz..."
$tarFile = "c:\LMS Community Learning Ecosystem\LMS-Enterprise\static-fe.tar.gz"
if (Test-Path $tarFile) { Remove-Item -Force $tarFile }
tar.exe -czf $tarFile -C $staging .

$sizeMb = [math]::Round((Get-Item $tarFile).Length / 1MB, 2)
Write-Host "SUCCESS: Created static-fe.tar.gz ($sizeMb MB)"
