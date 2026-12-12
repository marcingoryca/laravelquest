@echo off
cd /d "%~dp0"
if not exist "index.html" (
    echo Nie znaleziono index.html w folderze LaravelQuest.
    pause
    exit /b 1
)
start "" "index.html"
echo LaravelQuest otwarty w domyslnej przegladarce.
echo Serwer lokalny: powershell -ExecutionPolicy Bypass -File start.ps1 -Server
