@echo off
setlocal enabledelayedexpansion
title Hastivo - Platform Shutdown & Port Cleaner

echo ==============================================================================
echo                    HASTIVO - TERMINATING RUNNING SERVICES                    
echo ==============================================================================
echo.

set PORT_LIST=3000 3095 5000 5002 5095 5096 5173 8000 8001
set TERMINATED_COUNT=0

echo Scanning and terminating listener processes on Hastivo ports:
echo %PORT_LIST%
echo.

for %%P in (%PORT_LIST%) do (
    for /f "tokens=5" %%a in ('netstat -aon ^| findstr /R /C:":%%P .*LISTENING"') do (
        set "PID=%%a"
        if not "!PID!"=="0" (
            echo   [Killing PID !PID!] bound to port :%%P...
            taskkill /F /PID !PID! >nul 2>&1
            if !errorlevel! equ 0 (
                set /a TERMINATED_COUNT+=1
            )
        )
    )
)

:: Terminate cmd windows launched with Hastivo titles
echo.
echo Closing titled Hastivo terminal windows...
taskkill /F /FI "WINDOWTITLE eq Hastivo*" >nul 2>&1

echo.
echo ==============================================================================
echo Shutdown complete: %TERMINATED_COUNT% active service socket(s) terminated.
echo All Hastivo ports are now freed and ready for restart.
echo ==============================================================================
timeout /t 3 /nobreak >nul
exit /b 0
