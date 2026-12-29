@echo off
setlocal enabledelayedexpansion

:: ========================================================
:: Day - Windows Uninstaller Script
:: ========================================================

echo.
echo ========================================================
echo               Uninstalling Day from Windows
echo ========================================================
echo.

if not "%1"=="/quiet" (
    set /p CONFIRM="Are you sure you want to uninstall Day? (y/N): "
    if /i not "!CONFIRM!"=="y" (
        echo Uninstallation cancelled.
        exit /b 0
    )
)

:: Set paths
set "INSTALL_DIR=%LOCALAPPDATA%\Programs\Day"
set "DAY_DATA=%LOCALAPPDATA%\Day"

:: 1. Close any running Day instances
echo [1/4] Stopping Day processes...
taskkill /F /IM Day.exe /IM Day-hook.exe >nul 2>&1
ping 127.0.0.1 -n 2 >nul

:: 2. Remove Desktop and Start Menu Shortcuts
echo [2/4] Removing shortcuts...
powershell -NoProfile -ExecutionPolicy Bypass -Command ^
  "$desktop = [Environment]::GetFolderPath('Desktop'); " ^
  "$programs = [Environment]::GetFolderPath('Programs'); " ^
  "Remove-Item \"$desktop\Day.lnk\" -Force -ErrorAction SilentlyContinue; " ^
  "Remove-Item \"$programs\Day.lnk\" -Force -ErrorAction SilentlyContinue;"

:: 3. Remove Windows Registry Uninstall and autostart keys
echo [3/4] Removing Windows registry entries...
reg delete "HKCU\Software\Microsoft\Windows\CurrentVersion\Uninstall\Day" /f >nul 2>&1
reg delete "HKCU\Software\Microsoft\Windows\CurrentVersion\Run" /v "Day" /f >nul 2>&1

:: 4. Clean up application data and install directory
echo [4/4] Cleaning application files...
if exist "%DAY_DATA%\bin" rmdir /s /q "%DAY_DATA%\bin" >nul 2>&1
if exist "%DAY_DATA%\inbox" rmdir /s /q "%DAY_DATA%\inbox" >nul 2>&1
if exist "%DAY_DATA%\Day.log" del /f /q "%DAY_DATA%\Day.log" >nul 2>&1
if exist "%DAY_DATA%\panic.log" del /f /q "%DAY_DATA%\panic.log" >nul 2>&1

:: Remove install directory after this script exits so it does not lock itself
start "" /b cmd /c "ping 127.0.0.1 -n 3 >nul && if exist \"%INSTALL_DIR%\" rmdir /s /q \"%INSTALL_DIR%\""

echo.
echo ========================================================
echo            Day has been successfully uninstalled!
echo ========================================================
echo.

if not "%1"=="/quiet" (
    echo Press any key to exit...
    pause >nul
)

exit /b 0
