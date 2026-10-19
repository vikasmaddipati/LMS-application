@echo off
setlocal EnableDelayedExpansion

:: Check for administrative rights
net session >nul 2>&1
if %errorlevel% neq 0 (
    echo Requesting Administrator privileges to update hosts file...
    echo Set UAC = CreateObject^("Shell.Application"^) > "%temp%\getadmin.vbs"
    echo UAC.ShellExecute "%~s0", "", "", "runas", 1 >> "%temp%\getadmin.vbs"
    "%temp%\getadmin.vbs"
    del "%temp%\getadmin.vbs" >nul 2>&1
    exit /b
)

:: Running with Administrator privileges
set "HOSTS_FILE=%SystemRoot%\System32\drivers\etc\hosts"

findstr /i "lms.zerosyntax.in" "%HOSTS_FILE%" >nul 2>&1
if %errorlevel% neq 0 (
    echo. >> "%HOSTS_FILE%"
    echo # LMS Enterprise Server >> "%HOSTS_FILE%"
    echo 95.217.228.121 lms.zerosyntax.in >> "%HOSTS_FILE%"
    echo 95.217.228.121 api.lms.zerosyntax.in >> "%HOSTS_FILE%"
    echo 95.217.228.121 livekit.lms.zerosyntax.in >> "%HOSTS_FILE%"
    echo Successfully added LMS server mappings to hosts file!
) else (
    echo LMS server mappings already exist in hosts file.
)

:: Flush DNS
ipconfig /flushdns

:: Launch browser directly
start https://lms.zerosyntax.in

echo.
echo =======================================================
echo LMS fix applied! Opening https://lms.zerosyntax.in now.
echo =======================================================
timeout /t 3 >nul
