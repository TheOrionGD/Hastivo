@echo off
setlocal enabledelayedexpansion
title Hastivo - Master Platform Services Staggered Launcher

echo ==============================================================================
echo                 HASTIVO - STAGGERED PLATFORM SERVICES LAUNCHER                
echo ==============================================================================
echo.

:: Resolve workspace root directory (parent of batch folder)
set BATCH_DIR=%~dp0
for %%I in ("%BATCH_DIR%..") do set "ROOT_DIR=%%~fI"

:: Configurable delay between each service launch in seconds
set STAGGER_INTERVAL=3

:: Detect Python executable (project venv -> custom drive I: -> system PATH)
set PYTHON_BIN=python
if exist "%ROOT_DIR%\venv\Scripts\python.exe" (
    set "PYTHON_BIN=%ROOT_DIR%\venv\Scripts\python.exe"
) else if exist "I:\Python\python.exe" (
    set "PYTHON_BIN=I:\Python\python.exe"
)

:: Detect Node executable
set NODE_BIN=node
if exist "I:\nodejs\node.exe" (
    set "NODE_BIN=I:\nodejs\node.exe"
)

echo [Environment Detection]
echo   * Root Directory:      %ROOT_DIR%
echo   * Python Runtime:      !PYTHON_BIN!
echo   * Node.js Runtime:     !NODE_BIN!
echo   * Stagger Interval:    !STAGGER_INTERVAL! seconds
echo.

:: Check for conflicting ports before starting
echo [Pre-Flight Check] Scanning for active port bindings...
for %%P in (8000 8001 5000 5002 8080 3000) do (
    netstat -ano | findstr /R /C:":%%P .*LISTENING" >nul
    if !errorlevel! equ 0 (
        echo   [WARNING] Port :%%P is currently occupied.
    )
)
echo.

echo Launching platform subsystems sequentially with !STAGGER_INTERVAL!-second intervals...
echo.

:: 1. AI Language & Morphology Engine (Python / FastAPI :8000)
echo [1/5] Launching AI Language Engine (FastAPI :8000)...
start "Hastivo [1/5] - AI Language Service (:8000)" cmd /k "cd /d "%ROOT_DIR%\models" && title Hastivo AI Service (:8000) && color 0B && set "PYTHONPATH=%ROOT_DIR%\models" && "!PYTHON_BIN!" -m uvicorn app.main:app --host 127.0.0.1 --port 8000"
echo       Waiting !STAGGER_INTERVAL! seconds for AI Engine initialization...
timeout /t %STAGGER_INTERVAL% /nobreak >nul
echo.

:: 2. Computer Vision & Landmark Engine (Python / MediaPipe :8001)
echo [2/5] Launching Computer Vision Service (MediaPipe :8001)...
start "Hastivo [2/5] - Computer Vision Service (:8001)" cmd /k "cd /d "%ROOT_DIR%\images" && title Hastivo CV Service (:8001) && color 0D && set "PYTHONPATH=%ROOT_DIR%\images" && "!PYTHON_BIN!" -m uvicorn app.main:app --host 127.0.0.1 --port 8001"
echo       Waiting !STAGGER_INTERVAL! seconds for Computer Vision initialization...
timeout /t %STAGGER_INTERVAL% /nobreak >nul
echo.

:: 3. Core Backend Gateway (Node.js / Express :5000)
echo [3/5] Launching Core Backend Gateway (Express :5000)...
start "Hastivo [3/5] - Backend Gateway (:5000)" cmd /k "cd /d "%ROOT_DIR%\server" && title Hastivo Backend Gateway (:5000) && color 0A && npm start"
echo       Waiting !STAGGER_INTERVAL! seconds for Backend Gateway initialization...
timeout /t %STAGGER_INTERVAL% /nobreak >nul
echo.

:: 4. Real-Time Duplex Microservice (Node.js / WebSockets :5002)
echo [4/5] Launching Duplex WebSocket Microservice (:5002)...
start "Hastivo [4/6] - Duplex Microservice (:5002)" cmd /k "cd /d "%ROOT_DIR%\services" && title Hastivo Duplex Service (:5002) && color 0E && npm start"
echo       Waiting !STAGGER_INTERVAL! seconds for WebSocket Microservice initialization...
timeout /t %STAGGER_INTERVAL% /nobreak >nul
echo.

:: 5. Client Web Application (TanStack Start / React 19 / Vite :8080)
echo [5/5] Launching Client Application Workspace (TanStack Start :8080)...
start "Hastivo [5/5] - Client Workspace (:8080)" cmd /k "cd /d "%ROOT_DIR%\client" && title Hastivo Client Workspace (:8080) && color 0C && npm run dev"

echo.
echo ==============================================================================
echo               ALL PLATFORM SERVICES LAUNCHED SUCCESSFULLY                    
echo ==============================================================================
echo.
echo   * 1. AI Language Engine:       http://localhost:8000/health (docs at /docs)
echo   * 2. Computer Vision Service:   http://localhost:8001/health (docs at /docs)
echo   * 3. Core Backend Gateway:      http://localhost:5000/api/v1/health
echo   * 4. Duplex Real-Time Server:   http://localhost:5002/health (ws://)
echo   * 5. Client Web Application:    http://localhost:8080/
echo.
echo Press any key to exit launcher window (services keep running in background)...
pause >nul
