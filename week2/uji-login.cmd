:: Menyembunyikan tulisan perintah agar terminal lebih rapi
@echo off

:: Membuat variabel yang digunakan selama script berjalan
setlocal

:: Berpindah otomatis ke folder tempat file ini berada
:: Dalam project ini yaitu folder week2
cd /d "%~dp0"


:: ==========================================
:: LANGKAH 1 - MENYIAPKAN DATA LOGIN
:: ==========================================

:: Menyimpan username akun yang akan digunakan untuk pengujian
set "PASTA_TEST_USERNAME=user1"

:: Menyimpan password akun yang akan digunakan untuk pengujian
set "PASTA_TEST_PASSWORD=ubaya"

:: Menentukan alamat aplikasi yang akan diuji
set "PASTA_URL=http://localhost:4200"


:: ==========================================
:: LANGKAH 2 - MEMERIKSA FILE PENGUJIAN
:: ==========================================

:: Memeriksa apakah file pengujian login tersedia
:: Jika tidak ditemukan maka tampilkan pesan dan hentikan program
:: Angka 1 menandakan program berhenti karena terjadi masalah
if not exist "tests\pasta-login.spec.ts" (
    echo File tests\pasta-login.spec.ts belum ditemukan.
    exit /b 1
)


:: ==========================================
:: LANGKAH 3 - MENYALAKAN SERVER APLIKASI
:: ==========================================

:: Mencoba mengakses aplikasi localhost untuk mengecek apakah sudah aktif
:: curl digunakan untuk menghubungi alamat aplikasi
:: max-time 2 berarti maksimal menunggu selama 2 detik
:: nul digunakan untuk menyembunyikan hasil pengecekan
curl.exe -fs --max-time 2 "%PASTA_URL%/" >nul 2>&1

:: Jika pengecekan gagal berarti aplikasi belum dapat diakses
:: Buka terminal baru dan jalankan npm start untuk menyalakan aplikasi
if errorlevel 1 start "Server Pasta Aldo" cmd.exe /k "npm start"


:: ==========================================
:: LANGKAH 4 - MENUNGGU APLIKASI SIAP
:: ==========================================

:: Menampilkan informasi bahwa aplikasi sedang dipersiapkan
echo Menunggu Pasta Aldo siap...

:: Melakukan perulangan maksimal sebanyak 60 kali
:: Angka pertama adalah nilai awal
:: Angka kedua adalah penambahan setiap perulangan
:: Angka ketiga adalah batas akhir perulangan

:: Pada setiap perulangan curl akan mengecek aplikasi
:: Jika berhasil maka langsung menuju bagian server_siap
:: Jika belum berhasil maka tunggu 1 detik dan coba kembali
for /l %%i in (1,1,60) do (
    curl.exe -fs --max-time 2 "%PASTA_URL%/" >nul 2>&1
    if not errorlevel 1 goto server_siap
    timeout /t 1 /nobreak >nul
)

:: Jika sudah mencoba 60 kali dan aplikasi masih belum siap
:: Tampilkan pesan kegagalan
echo Pasta Aldo belum siap. Lihat jendela Server Pasta Aldo.

:: Menghentikan program karena aplikasi belum dapat diuji
exit /b 1


:: ==========================================
:: LANGKAH 5 - MENJALANKAN AUTOMATION TEST
:: ==========================================

:: Bagian ini dituju ketika aplikasi sudah berhasil diakses
:server_siap

:: Menampilkan informasi bahwa pengujian akan dimulai
echo Pasta Aldo siap. Menjalankan pengujian Authentication...

:: npx.cmd digunakan untuk menjalankan Playwright
:: playwright test merupakan perintah untuk menjalankan pengujian
:: pasta-login.spec.ts merupakan file yang berisi skenario login
:: project chromium menentukan browser yang digunakan
:: headed membuat browser terlihat ketika pengujian berlangsung
:: workers=1 membuat pengujian berjalan satu per satu
call npx.cmd playwright test "pasta-login.spec.ts" --project=chromium --headed --workers=1

:: Mengakhiri script dan mengembalikan status hasil pengujian
:: Nilai 0 menandakan perintah berhasil
exit /b %errorlevel%
