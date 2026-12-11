@echo off
setlocal
cd /d "%~dp0"

set "PASTA_TEST_USERNAME=user1"
set "PASTA_TEST_PASSWORD=ubaya"
set "PASTA_URL=http://localhost:4200"

if not exist "tests\pasta-update-delete.spec.ts" (
    echo File tests\pasta-update-delete.spec.ts belum ditemukan. Salin dulu ke folder tests.
    pause
    exit /b 1
)

curl.exe -fs --max-time 2 "%PASTA_URL%/" >nul 2>&1
if errorlevel 1 start "Server Pasta" cmd.exe /k "npm start"

echo Menunggu aplikasi siap...
for /l %%i in (1,1,60) do (
    curl.exe -fs --max-time 2 "%PASTA_URL%/" >nul 2>&1
    if not errorlevel 1 goto server_siap
    timeout /t 1 /nobreak >nul
)

echo Aplikasi belum siap. Lihat jendela server.
pause
exit /b 1

:server_siap
echo Menjalankan skenario Update dan Delete Pasta...
call npx playwright test "pasta-update-delete.spec.ts" --project=chromium --headed --workers=1
set "HASIL_TEST=%errorlevel%"

call npx playwright show-report
pause
exit /b %HASIL_TEST%
