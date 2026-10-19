$loginRes = curl.exe -k -s -c cookies.txt -d "user=lmszeros&pass=-6Y7)mWfq5KY8p" "https://lms.zerosyntax.in:2083/login/?login_only=1" | ConvertFrom-Json
$token = $loginRes.security_token

Write-Host "1. Writing backend/run_node.sh..."
$runNodeSh = @'
#!/bin/bash
export UV_THREADPOOL_SIZE=1
export TOKIO_WORKER_THREADS=1
export RAYON_NUM_THREADS=1
export NODE_OPTIONS="--v8-pool-size=1 --max-old-space-size=256"
exec /opt/alt/alt-nodejs20/root/usr/bin/node --v8-pool-size=1 --max-old-space-size=256 "$@"
'@
$bodySh = "dir=" + [System.Uri]::EscapeDataString("/home/lmszeros/backend") + "&file=run_node.sh&content=" + [System.Uri]::EscapeDataString($runNodeSh)
curl.exe -k -s -b cookies.txt -d $bodySh "https://lms.zerosyntax.in:2083$token/execute/Fileman/save_file_content" | Out-Null

$chmodUrl = "https://lms.zerosyntax.in:2083$token/json-api/cpanel?cpanel_jsonapi_module=Fileman&cpanel_jsonapi_func=fileop&cpanel_jsonapi_apiversion=2&op=chmod&metadata=0755&sourcefiles=/home/lmszeros/backend/run_node.sh"
curl.exe -k -s -b cookies.txt $chmodUrl | Out-Null

Write-Host "2. Updating backend/.env..."
$envContent = @'
DATABASE_URL="mysql://lmszeros_usr:LmsDb%40Pass2026%21@localhost:3306/lmszeros_lms?connection_limit=1&pool_timeout=10"
TOKIO_WORKER_THREADS=1
RAYON_NUM_THREADS=1
UV_THREADPOOL_SIZE=1
JWT_SECRET="lms-enterprise-super-secure-production-jwt-key-2026-min-32-chars"
JWT_REFRESH_SECRET="lms-enterprise-refresh-secret-key-min-32-chars-long"
JWT_ACCESS_EXPIRES_IN="15m"
PORT=5000
FRONTEND_URL="https://lms.zerosyntax.in"
NODE_ENV="production"
'@
$bodyEnv = "dir=" + [System.Uri]::EscapeDataString("/home/lmszeros/backend") + "&file=.env&content=" + [System.Uri]::EscapeDataString($envContent)
curl.exe -k -s -b cookies.txt -d $bodyEnv "https://lms.zerosyntax.in:2083$token/execute/Fileman/save_file_content" | Out-Null

Write-Host "3. Updating backend/server.js..."
$serverJs = @'
process.env.UV_THREADPOOL_SIZE = '1';
process.env.TOKIO_WORKER_THREADS = '1';
process.env.RAYON_NUM_THREADS = '1';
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
'@
$bodyServer = "dir=" + [System.Uri]::EscapeDataString("/home/lmszeros/backend") + "&file=server.js&content=" + [System.Uri]::EscapeDataString($serverJs)
curl.exe -k -s -b cookies.txt -d $bodyServer "https://lms.zerosyntax.in:2083$token/execute/Fileman/save_file_content" | Out-Null

Write-Host "4. Updating public_html/api/.htaccess..."
$apiHt = @'
# DO NOT REMOVE. CLOUDLINUX PASSENGER CONFIGURATION BEGIN
PassengerAppRoot "/home/lmszeros/backend"
PassengerBaseURI "/"
PassengerNodejs "/home/lmszeros/backend/run_node.sh"
PassengerAppType node
PassengerStartupFile server.js
PassengerAppEnv production
PassengerMaxInstances 1
PassengerMinInstances 1
# DO NOT REMOVE. CLOUDLINUX PASSENGER CONFIGURATION END

RewriteEngine On
RewriteCond %{HTTP_HOST} ^lms\.zerosyntax\.in$ [NC]
RewriteRule ^(.*)$ https://api.lms.zerosyntax.in/$1 [R=307,L]
'@
$bodyApiHt = "dir=" + [System.Uri]::EscapeDataString("/home/lmszeros/public_html/api") + "&file=.htaccess&content=" + [System.Uri]::EscapeDataString($apiHt)
curl.exe -k -s -b cookies.txt -d $bodyApiHt "https://lms.zerosyntax.in:2083$token/execute/Fileman/save_file_content" | Out-Null

Write-Host "5. Clearing backend/stderr.log and triggering restart..."
$bodyStderr = "dir=" + [System.Uri]::EscapeDataString("/home/lmszeros/backend") + "&file=stderr.log&content=" + [System.Uri]::EscapeDataString("")
curl.exe -k -s -b cookies.txt -d $bodyStderr "https://lms.zerosyntax.in:2083$token/execute/Fileman/save_file_content" | Out-Null

$now = (Get-Date).ToString()
$bodyRestart = "dir=" + [System.Uri]::EscapeDataString("/home/lmszeros/backend/tmp") + "&file=restart.txt&content=" + [System.Uri]::EscapeDataString($now)
curl.exe -k -s -b cookies.txt -d $bodyRestart "https://lms.zerosyntax.in:2083$token/execute/Fileman/save_file_content" | Out-Null

Write-Host "COMPLETED_THREAD_OPTIMIZATION"
