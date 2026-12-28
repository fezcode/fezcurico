@echo off
powershell -NoProfile -ExecutionPolicy Bypass -File "%~dp0uninstall-icons.ps1" %*
echo.
pause
