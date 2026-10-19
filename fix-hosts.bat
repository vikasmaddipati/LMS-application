@echo off
:: Batch script to map lms.zerosyntax.in to 95.217.228.121 in Windows hosts file
NET SESSION >nul 2>&1
if %ERRORLEVEL% NEQ 0 (
    echo [!] Requesting administrator privileges...
    powershell -Command "Start-Process cmd -ArgumentList '/c \"%~dpnx0\"' -Verb RunAs"
    exit /b
)

set HOSTS_FILE=%SystemRoot%\System32\drivers\etc\hosts
echo [*] Checking %HOSTS_FILE%...

findstr /i "lms.zerosyntax.in" "%HOSTS_FILE%" >nul 2>&1
if %ERRORLEVEL% EQU 0 (
    echo [OK] lms.zerosyntax.in is already present in hosts file.
) else (
    echo. >> "%HOSTS_FILE%"
    echo # LMS Enterprise Staging Server >> "%HOSTS_FILE%"
    echo 95.217.228.121 lms.zerosyntax.in >> "%HOSTS_FILE%"
    echo 95.217.228.121 api.lms.zerosyntax.in >> "%HOSTS_FILE%"
    echo 95.217.228.121 livekit.lms.zerosyntax.in >> "%HOSTS_FILE%"
    echo [SUCCESS] Added entries for lms.zerosyntax.in to hosts file!
)

echo [*] Flushing DNS cache...
ipconfig /flushdns

echo.
echo ============================================================
echo DONE! You can now refresh https://lms.zerosyntax.in in your browser.
echo ============================================================
pause
