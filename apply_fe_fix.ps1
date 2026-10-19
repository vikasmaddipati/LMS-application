$loginRes = curl.exe -k -s -c cookies.txt -d "user=lmszeros&pass=-6Y7)mWfq5KY8p" "https://lms.zerosyntax.in:2083/login/?login_only=1" | ConvertFrom-Json
$token = $loginRes.security_token

# 1. Update server.js
$newServerJs = @"
process.env.UV_THREADPOOL_SIZE = '1';
process.env.NODE_ENV = 'production';
const path = require('path');
const Module = require('module');

const venvModules = '/home/lmszeros/nodevenv/lms-frontend/20/lib/node_modules';
if (!Module.globalPaths.includes(venvModules)) {
  Module.globalPaths.push(venvModules);
}
process.env.NODE_PATH = venvModules;

const { createServer } = require('http');
const { parse } = require('url');
const next = require('next');

const dev = false;
const port = parseInt(process.env.PORT, 10) || 3000;
const app = next({ dev, dir: __dirname });
const handle = app.getRequestHandler();

let preparePromise = app.prepare();

const server = createServer(async (req, res) => {
  try {
    await preparePromise;
    const parsedUrl = parse(req.url, true);
    await handle(req, res, parsedUrl);
  } catch (err) {
    console.error('Error occurred handling', req.url, err);
    res.statusCode = 500;
    res.setHeader('Content-Type', 'text/plain');
    res.end('Application Error:\n' + (err.stack || err.message));
  }
});

server.listen(port, () => {
  console.log(`> Ready on port ${port}`);
});
"@

$bodyServer = "dir=" + [System.Uri]::EscapeDataString("/home/lmszeros/lms-frontend") + "&file=server.js&content=" + [System.Uri]::EscapeDataString($newServerJs)
curl.exe -k -s -b cookies.txt -d $bodyServer "https://lms.zerosyntax.in:2083$token/execute/Fileman/save_file_content" | Out-Null
Write-Host "server.js updated"

# 2. Update public_html/.htaccess
$newHtaccess = @"
# DO NOT REMOVE. CLOUDLINUX PASSENGER CONFIGURATION BEGIN
PassengerAppRoot "/home/lmszeros/lms-frontend"
PassengerBaseURI "/"
PassengerNodejs "/opt/alt/alt-nodejs20/root/usr/bin/node"
PassengerAppType node
PassengerStartupFile server.js
PassengerAppEnv production
# DO NOT REMOVE. CLOUDLINUX PASSENGER CONFIGURATION END
# php -- BEGIN cPanel-generated handler, do not edit
# Set the “ea-php82” package as the default “PHP” programming language.
<IfModule mime_module>
  AddHandler application/x-httpd-ea-php82 .php .php8 .phtml
</IfModule>
# php -- END cPanel-generated handler, do not edit
# BEGIN cPanel-generated php ini directives, do not edit
# Manual editing of this file may result in unexpected behavior.
# To make changes to this file, use the cPanel MultiPHP INI Editor (Home >> Software >> MultiPHP INI Editor)
# For more information, read our documentation (https://go.cpanel.net/EA4ModifyINI)
<IfModule php8_module>
   php_value error_log "/home/lmszeros/logs/php.error.log"
   php_flag log_errors On
</IfModule>
<IfModule lsapi_module>
   php_value error_log "/home/lmszeros/logs/php.error.log"
   php_flag log_errors On
</IfModule>
# END cPanel-generated php ini directives, do not edit
# DO NOT REMOVE OR MODIFY. CLOUDLINUX ENV VARS CONFIGURATION BEGIN
<IfModule Litespeed>
</IfModule>
# DO NOT REMOVE OR MODIFY. CLOUDLINUX ENV VARS CONFIGURATION END
"@

$bodyHtaccess = "dir=" + [System.Uri]::EscapeDataString("/home/lmszeros/public_html") + "&file=.htaccess&content=" + [System.Uri]::EscapeDataString($newHtaccess)
curl.exe -k -s -b cookies.txt -d $bodyHtaccess "https://lms.zerosyntax.in:2083$token/execute/Fileman/save_file_content" | Out-Null
Write-Host "public_html/.htaccess updated"

# 3. Clear stderr.log
$bodyStderr = "dir=" + [System.Uri]::EscapeDataString("/home/lmszeros/lms-frontend") + "&file=stderr.log&content=" + [System.Uri]::EscapeDataString("")
curl.exe -k -s -b cookies.txt -d $bodyStderr "https://lms.zerosyntax.in:2083$token/execute/Fileman/save_file_content" | Out-Null
Write-Host "stderr.log cleared"

# 4. Touch tmp/restart.txt
$now = (Get-Date).ToString()
$bodyRestart = "dir=" + [System.Uri]::EscapeDataString("/home/lmszeros/lms-frontend/tmp") + "&file=restart.txt&content=" + [System.Uri]::EscapeDataString($now)
curl.exe -k -s -b cookies.txt -d $bodyRestart "https://lms.zerosyntax.in:2083$token/execute/Fileman/save_file_content" | Out-Null
Write-Host "Restart triggered"
