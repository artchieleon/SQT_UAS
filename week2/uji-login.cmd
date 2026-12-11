@echo off
setlocal
cd /d "%~dp0"

set "PASTA_TEST_USERNAME=user1"
set "PASTA_TEST_PASSWORD=ubaya"
set "PASTA_URL=http://localhost:4200"

if not exist "tests\pasta-login.spec.ts" (
    echo File tests\pasta-login.spec.ts belum ditemukan.
    exit /b 1
)

curl.exe -fs --max-time 2 "%PASTA_URL%/" >nul 2>&1
if errorlevel 1 start "Server Pasta Aldo" cmd.exe /k "npm start"

echo Menunggu Pasta Aldo siap...
for /l %%i in (1,1,60) do (
    curl.exe -fs --max-time 2 "%PASTA_URL%/" >nul 2>&1
    if not errorlevel 1 goto server_siap
    timeout /t 1 /nobreak >nul
)

echo Pasta Aldo belum siap. Lihat jendela Server Pasta Aldo.
exit /b 1

:server_siap
echo Pasta Aldo siap. Menjalankan pengujian Authentication...
call npx.cmd playwright test "pasta-login.spec.ts" --project=chromium --headed --workers=1
exit /b %errorlevel%