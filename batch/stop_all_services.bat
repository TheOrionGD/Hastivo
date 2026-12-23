@echo off
setlocal enabledelayedexpansion
title Hastivo - Platform Shutdown & Port Cleaner

echo ==============================================================================
echo                    HASTIVO - TERMINATING RUNNING SERVICES                    
echo ==============================================================================
echo.

set PORT_LIST=3000 5000 5002 8000 8001 8080 5173
set TERMINATED_COUNT=0

echo Scanning and terminating listener processes on Hastivo ports:
echo %PORT_LIST%
echo.

for %%P in (%PORT_LIST%) do (
    for /f "tokens=5" %%a in ('netstat -aon ^| findstr /R /C:":%%P .*LISTENING"') do (
        set "PID=%%a"
        if not "!PID!"=="0" (
            for /f "tokens=1 delims=," %%p in ('tasklist /FI "PID eq !PID!" /NH /FO CSV 2^>nul') do (
                set "PROC=%%~p"
                if /i "!PROC!"=="Antigravity.exe" (
                    echo   [Skipping PID !PID! ^(!PROC!^)] on port :%%P...
                ) else if /i "!PROC!"=="Code.exe" (
                    echo   [Skipping PID !PID! ^(!PROC!^)] on port :%%P...
                ) else if /i "!PROC!"=="chrome.exe" (
                    echo   [Skipping PID !PID! ^(!PROC!^)] on port :%%P...
                ) else if /i "!PROC!"=="msedge.exe" (
                    echo   [Skipping PID !PID! ^(!PROC!^)] on port :%%P...
                ) else if /i "!PROC!"=="explorer.exe" (
                    echo   [Skipping PID !PID! ^(!PROC!^)] on port :%%P...
                ) else (
                    echo   [Killing PID !PID! ^(!PROC!^)] bound to port :%%P...
                    taskkill /F /PID !PID! >nul 2>&1
                    if !errorlevel! equ 0 (
                        set /a TERMINATED_COUNT+=1
                    )
                )
            )
        )
    )
)

:: Terminate cmd windows launched with Hastivo titles
echo.
echo Closing titled Hastivo terminal windows...
taskkill /F /FI "IMAGENAME eq cmd.exe" /FI "WINDOWTITLE eq Hastivo*" >nul 2>&1

echo.
echo ==============================================================================
echo Shutdown complete: %TERMINATED_COUNT% active service socket(s) terminated.
echo All Hastivo ports are now freed and ready for restart.
echo ==============================================================================
timeout /t 2 /nobreak >nul
exit /b 0
