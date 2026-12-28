@echo off
powershell -NoProfile -ExecutionPolicy Bypass -File "%~dp0tools\uninstall-pointers.ps1" %*
set "code=%errorlevel%"
rem Double-clicked: keep the window open so the result can be read.
if "%~1"=="" (
  echo.
  pause
)
exit /b %code%
