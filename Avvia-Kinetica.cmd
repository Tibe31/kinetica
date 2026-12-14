@echo off
setlocal
cd /d "%~dp0"
if not exist ".local\policy.onnx" (
 echo Policy lungo1 assente. Vedi README.md per il setup locale.
 pause
 exit /b 1
)
if not exist ".venv\Scripts\python.exe" (
 uv venv --python 3.12 .venv || goto failed
 uv pip install --python .venv\Scripts\python.exe -r physics\requirements.txt || goto failed
)
if not exist "dist\index.html" (
 call npm.cmd ci || goto failed
 call npm.cmd run build || goto failed
)
curl.exe -fsS --noproxy "*" --max-time 2 http://127.0.0.1:8765/ 2>nul | findstr /C:"Kinetica" >nul
if not errorlevel 1 (
 start "" "http://127.0.0.1:8765/#mujoco"
 exit /b 0
)
.venv\Scripts\python.exe -m physics.server --open
if errorlevel 1 goto failed
exit /b 0
:failed
echo Avvio non riuscito. Consulta README.md.
pause
exit /b 1
