@echo off
setlocal

set "APP_NAME=WindowsUp"
set "EXE_NAME=windowsup.exe"
set "SOURCE_DIR=%~dp0bin"
set "SOURCE_PATH=%SOURCE_DIR%\%EXE_NAME%"
set "INSTALL_DIR=%ProgramFiles%\WindowsUp"
set "TARGET_PATH=%INSTALL_DIR%\%EXE_NAME%"
set "SHORTCUT_PATH=%ProgramData%\Microsoft\Windows\Start Menu\Programs\%APP_NAME%.lnk"

if not exist "%SOURCE_PATH%" (
    echo Error: %SOURCE_PATH% not found
    exit /b 1
)

if not exist "%INSTALL_DIR%" (
    mkdir "%INSTALL_DIR%"
)

copy /Y "%SOURCE_PATH%" "%TARGET_PATH%"
if %ERRORLEVEL% neq 0 (
    echo Error: Failed to copy executable
    exit /b 1
)

echo Creating Start Menu shortcut...

powershell -NoProfile -Command ^
    "$ws = New-Object -ComObject WScript.Shell; " ^
    "$s = $ws.CreateShortcut('%SHORTCUT_PATH%'); " ^
    "$s.TargetPath = '%TARGET_PATH%'; " ^
    "$s.WorkingDirectory = '%INSTALL_DIR%'; " ^
    "$s.Description = 'Update Windows'; " ^
    "$s.Save()"

if %ERRORLEVEL% neq 0 (
    echo Error: Failed to create shortcut
    exit /b 1
)

echo Done. %APP_NAME% has been installed to the Start Menu.
