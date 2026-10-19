$loginRes = curl.exe -k -s -c cookies.txt -d "user=lmszeros&pass=-6Y7)mWfq5KY8p" "https://lms.zerosyntax.in:2083/login/?login_only=1" | ConvertFrom-Json
$token = $loginRes.security_token

# 1. Update /home/lmszeros/lms-frontend/server.js
$serverJs = @"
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

console.log('> Preparing Next.js app...');
app.prepare().then(() => {
  const server = createServer(async (req, res) => {
    try {
      const parsedUrl = parse(req.url, true);
      await handle(req, res, parsedUrl);
    } catch (err) {
      console.error('Error handling', req.url, err);
      res.statusCode = 500;
      res.end('Internal Server Error');
    }
  });

  server.listen(port, () => {
    console.log('> Ready on port ' + port);
  });
}).catch(err => {
  console.error('Failed to prepare Next.js app:', err);
  process.exit(1);
});
"@

$bodyServer = "dir=" + [System.Uri]::EscapeDataString("/home/lmszeros/lms-frontend") + "&file=server.js&content=" + [System.Uri]::EscapeDataString($serverJs)
curl.exe -k -s -b cookies.txt -d $bodyServer "https://lms.zerosyntax.in:2083$token/execute/Fileman/save_file_content" | Out-Null
Write-Host "server.js updated."

# 2. Update run_node.sh
$nodeSh = @"
#!/bin/bash
export UV_THREADPOOL_SIZE=1
export NODE_OPTIONS="--v8-pool-size=1 --max-old-space-size=384"
exec /opt/alt/alt-nodejs20/root/usr/bin/node --v8-pool-size=1 --max-old-space-size=384 "`$@"
"@
$bodyNodeSh = "dir=" + [System.Uri]::EscapeDataString("/home/lmszeros/lms-frontend") + "&file=run_node.sh&content=" + [System.Uri]::EscapeDataString($nodeSh)
curl.exe -k -s -b cookies.txt -d $bodyNodeSh "https://lms.zerosyntax.in:2083$token/execute/Fileman/save_file_content" | Out-Null

$chmodUrl = "https://lms.zerosyntax.in:2083$token/json-api/cpanel?cpanel_jsonapi_module=Fileman&cpanel_jsonapi_func=fileop&cpanel_jsonapi_apiversion=2&op=chmod&metadata=0755&sourcefiles=/home/lmszeros/lms-frontend/run_node.sh"
curl.exe -k -s -b cookies.txt $chmodUrl | Out-Null
Write-Host "run_node.sh updated and chmod 0755."

# 3. Update public_html/.htaccess
$feHtaccess = @"
# DO NOT REMOVE. CLOUDLINUX PASSENGER CONFIGURATION BEGIN
PassengerAppRoot "/home/lmszeros/lms-frontend"
PassengerBaseURI "/"
PassengerNodejs "/home/lmszeros/lms-frontend/run_node.sh"
PassengerAppType node
PassengerStartupFile server.js
PassengerAppEnv production
PassengerMaxInstances 1
PassengerMinInstances 1
# DO NOT REMOVE. CLOUDLINUX PASSENGER CONFIGURATION END
<IfModule mime_module>
  AddHandler application/x-httpd-ea-php82 .php .php8 .phtml
</IfModule>
<IfModule php8_module>
   php_value error_log "/home/lmszeros/logs/php.error.log"
   php_flag log_errors On
</IfModule>
<IfModule lsapi_module>
   php_value error_log "/home/lmszeros/logs/php.error.log"
   php_flag log_errors On
</IfModule>
"@
$bodyFeHt = "dir=" + [System.Uri]::EscapeDataString("/home/lmszeros/public_html") + "&file=.htaccess&content=" + [System.Uri]::EscapeDataString($feHtaccess)
curl.exe -k -s -b cookies.txt -d $bodyFeHt "https://lms.zerosyntax.in:2083$token/execute/Fileman/save_file_content" | Out-Null
Write-Host "public_html/.htaccess updated."

# 4. Clear stderr.log
$bodyStderr = "dir=" + [System.Uri]::EscapeDataString("/home/lmszeros/lms-frontend") + "&file=stderr.log&content=" + [System.Uri]::EscapeDataString("")
curl.exe -k -s -b cookies.txt -d $bodyStderr "https://lms.zerosyntax.in:2083$token/execute/Fileman/save_file_content" | Out-Null

# 5. Touch restart.txt
$now = (Get-Date).ToString()
$bodyRestart = "dir=" + [System.Uri]::EscapeDataString("/home/lmszeros/lms-frontend/tmp") + "&file=restart.txt&content=" + [System.Uri]::EscapeDataString($now)
curl.exe -k -s -b cookies.txt -d $bodyRestart "https://lms.zerosyntax.in:2083$token/execute/Fileman/save_file_content" | Out-Null
Write-Host "Cleared stderr and touched restart.txt."
