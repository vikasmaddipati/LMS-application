$loginRes = curl.exe -k -s -c cookies.txt -d "user=lmszeros&pass=-6Y7)mWfq5KY8p" "https://lms.zerosyntax.in:2083/login/?login_only=1" | ConvertFrom-Json
$token = $loginRes.security_token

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
</IfModule>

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

# 7. SPA Fallback
RewriteCond %{REQUEST_FILENAME} !-f
RewriteRule ^(.*)$ /index.html [L]
'@

$bodyHt = "dir=" + [System.Uri]::EscapeDataString("/home/lmszeros/public_html") + "&file=.htaccess&content=" + [System.Uri]::EscapeDataString($htaccessContent)
curl.exe -k -s -b cookies.txt -d $bodyHt "https://lms.zerosyntax.in:2083$token/execute/Fileman/save_file_content" | Out-Null
Write-Host "Updated public_html/.htaccess with priority .html mapping."
