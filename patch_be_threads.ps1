$loginRes = curl.exe -k -s -c cookies.txt -d "user=lmszeros&pass=-6Y7)mWfq5KY8p" "https://lms.zerosyntax.in:2083/login/?login_only=1" | ConvertFrom-Json
$token = $loginRes.security_token

# 1. Update backend/server.js with UV_THREADPOOL_SIZE=1 at line 1
$beServerJs = @"
process.env.UV_THREADPOOL_SIZE = '1';
require('dotenv').config();

// Safe fallback for bcrypt to bcryptjs
try {
  require('bcrypt');
} catch (e) {
  const Module = require('module');
  const bcryptjs = require('bcryptjs');
  const orig = Module.prototype.require;
  Module.prototype.require = function (id) {
    if (id === 'bcrypt') return bcryptjs;
    return orig.apply(this, arguments);
  };
}

const Module = require('module');
const extraMods = '/home/lmszeros/nodevenv/lms-frontend/20/lib/node_modules';
if (!Module.globalPaths.includes(extraMods)) {
  Module.globalPaths.push(extraMods);
}

// Start NestJS app
require('./dist/src/main.js');
"@

$bodyBe = "dir=" + [System.Uri]::EscapeDataString("/home/lmszeros/backend") + "&file=server.js&content=" + [System.Uri]::EscapeDataString($beServerJs)
curl.exe -k -s -b cookies.txt -d $bodyBe "https://lms.zerosyntax.in:2083$token/execute/Fileman/save_file_content" | Out-Null
Write-Host "Updated backend/server.js."

# 2. Update public_html/api/.htaccess to use run_node.sh
$apiHtaccess = @"
# DO NOT REMOVE. CLOUDLINUX PASSENGER CONFIGURATION BEGIN
PassengerAppRoot "/home/lmszeros/backend"
PassengerBaseURI "/"
PassengerNodejs "/home/lmszeros/lms-frontend/run_node.sh"
PassengerAppType node
PassengerStartupFile server.js
PassengerAppEnv production
# DO NOT REMOVE. CLOUDLINUX PASSENGER CONFIGURATION END
"@

$bodyApiHt = "dir=" + [System.Uri]::EscapeDataString("/home/lmszeros/public_html/api") + "&file=.htaccess&content=" + [System.Uri]::EscapeDataString($apiHtaccess)
curl.exe -k -s -b cookies.txt -d $bodyApiHt "https://lms.zerosyntax.in:2083$token/execute/Fileman/save_file_content" | Out-Null
Write-Host "Updated public_html/api/.htaccess."

# 3. Touch backend/tmp/restart.txt
$now = (Get-Date).ToString()
$bodyBeRestart = "dir=" + [System.Uri]::EscapeDataString("/home/lmszeros/backend/tmp") + "&file=restart.txt&content=" + [System.Uri]::EscapeDataString($now)
curl.exe -k -s -b cookies.txt -d $bodyBeRestart "https://lms.zerosyntax.in:2083$token/execute/Fileman/save_file_content" | Out-Null
Write-Host "Triggered backend restart."
