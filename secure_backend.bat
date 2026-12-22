@echo off
setlocal
cd /d "%~dp0"

where python >nul 2>nul
if errorlevel 1 (
    echo ERROR: Python not found in PATH.
    pause
    exit /b 1
)

python secure_backend.py
if errorlevel 1 (
    pause
    exit /b 1
)

echo.
echo Running static security tests...
node --test tests\backend-security.test.mjs
if errorlevel 1 (
    echo.
    echo Tests failed. Review output above before committing.
    pause
    exit /b 1
)

echo.
echo All checks passed. Review with: git diff
pause