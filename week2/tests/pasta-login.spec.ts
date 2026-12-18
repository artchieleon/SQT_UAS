// ======================================================
// URUTAN KERJA AUTOMATION AUTHENTICATION
// ======================================================

// 1. Mengambil username dan password dari uji-login.cmd.
// 2. Menentukan letak kolom username, password dan tombol.
// 3. Menyiapkan fungsi bantuan untuk melakukan login.
// 4. Membuka halaman aplikasi sebelum setiap pengujian.
// 5. Menjalankan masing-masing skenario pengujian.
// 6. Membandingkan hasil aktual dengan hasil yang diharapkan.
// 7. Playwright mencatat hasil Passed atau Failed.
// 8. Playwright membuat laporan pengujian.

// Fungsi yang dibuat di awal hanya disiapkan terlebih dahulu.
// Fungsi tersebut bekerja ketika dipanggil oleh suatu test case.


// ======================================================
// BAGIAN 1 - MENGAMBIL FITUR DARI PLAYWRIGHT
// ======================================================

// import digunakan untuk mengambil fitur dari library Playwright.

// expect digunakan untuk memeriksa hasil pengujian.
// test digunakan untuk membuat sebuah kasus pengujian.
// Page merupakan tipe data untuk halaman browser.

// Analoginya, test adalah soal ujian,
// Page adalah tempat mengerjakan soal,
// dan expect adalah pemeriksa jawaban.
import { expect, test, type Page } from '@playwright/test';


// ======================================================
// BAGIAN 2 - MENYIAPKAN DATA PENGUJIAN
// ======================================================

// const digunakan untuk menyimpan nilai yang tidak diganti.

// process.env digunakan untuk mengambil variabel dari uji-login.cmd.

// Mengambil username yang sudah disiapkan.
// Jika variabel tidak tersedia maka gunakan teks kosong.
const username = process.env.PASTA_TEST_USERNAME ?? '';

// Mengambil password yang sudah disiapkan.
const password = process.env.PASTA_TEST_PASSWORD ?? '';

// Menyimpan alamat API yang digunakan aplikasi untuk melakukan login.

// API adalah penghubung antara aplikasi dengan server.
// Aplikasi mengirim username dan password ke alamat ini.
// Server kemudian memberikan jawaban mengenai hasil login.
const urlLogin = 'https://ubaya.fun/hybrid/160424107/login.php';

// Menyiapkan username yang diasumsikan belum pernah terdaftar.
// Digunakan untuk menguji penolakan akun yang tidak dikenal.
const namaTidakTerdaftar = 'sqt_auth_unknown';

// Menentukan letak kolom username pada halaman aplikasi.

// ion-input merupakan komponen input dari Ionic.
// label="Username" digunakan untuk memilih kolom Username.
// input merupakan bagian yang dapat diisi menggunakan keyboard.
const kolomUsername = 'ion-input[label="Username"] input';

// Menentukan letak kolom password pada halaman aplikasi.
const kolomPassword = 'ion-input[label="Password"] input';

// Menyimpan pesan kesalahan yang diharapkan pada pengujian tertentu.

// Nantinya pesan ini dibandingkan dengan pesan yang muncul
// ketika aplikasi menolak login.
const pesanDitolak = 'Username atau password salah';


// ======================================================
// BAGIAN 3 - MENENTUKAN BENTUK JAWABAN API
// ======================================================

// type digunakan untuk mendefinisikan bentuk sebuah data.

// ResponsLogin menggambarkan data jawaban dari API login.
type ResponsLogin = {

  // result menyimpan status hasil login.
  // Contohnya success atau error.
  // string berarti datanya berupa teks.
  result: string;

  // message menyimpan pesan dari API.
  // Tanda ? berarti data ini boleh tidak tersedia.
  message?: string;
};


// ======================================================
// BAGIAN 4 - MENCARI TOMBOL LOGIN
// ======================================================

// function digunakan untuk membuat kumpulan perintah
// yang dapat digunakan berulang kali.

// page adalah halaman browser yang sedang diuji.
function tombolLogin(page: Page) {

  // locator digunakan untuk mencari elemen pada halaman.

  // Cari komponen dengan nama ion-button.
  // filter digunakan untuk menyaring hasil pencarian.
  // hasText digunakan untuk mencari berdasarkan tulisan tombol.

  // ^ berarti awal tulisan.
  // \s* mengizinkan adanya spasi.
  // Login merupakan tulisan yang dicari.
  // $ berarti akhir tulisan.
  // i berarti mengabaikan huruf kapital dan huruf kecil.

  // return mengembalikan hasil pencarian tombol Login.
  return page.locator('ion-button')
    .filter({ hasText: /^\s*Login\s*$/i });
}


// ======================================================
// BAGIAN 5 - MENCARI TAB HOME
// ======================================================

// Fungsi ini digunakan untuk menemukan tombol Home.

// Tab Home menjadi salah satu tanda bahwa pengguna
// telah berhasil masuk ke dalam aplikasi.
function tabHome(page: Page) {

  // Cari kumpulan tombol navigasi pada bagian bawah aplikasi.
  return page.locator('ion-tab-bar.app-footer-tabs ion-tab-button')

    // Dari semua tombol yang ditemukan,
    // pilih tombol yang memiliki tulisan Home.
    .filter({ hasText: /^\s*Home\s*$/i });
}


// ======================================================
// BAGIAN 6 - MEMERIKSA TAMPILAN FORM LOGIN
// ======================================================

// async digunakan ketika fungsi memiliki proses yang perlu ditunggu.

// await digunakan untuk menunggu suatu proses selesai
// sebelum melanjutkan ke perintah berikutnya.

// Analoginya seperti menunggu halaman selesai terbuka
// sebelum mulai mengetik username dan password.
async function cekFormLogin(page: Page) {

  // Cari kolom username dan pastikan terlihat pada halaman.
  // toBeVisible berarti elemen harus terlihat.
  await expect(page.locator(kolomUsername)).toBeVisible();

  // Cari kolom password dan pastikan terlihat pada halaman.
  await expect(page.locator(kolomPassword)).toBeVisible();

  // Memastikan jumlah tab Home adalah 0.
  // Artinya pengguna masih berada pada tampilan login.
  await expect(tabHome(page)).toHaveCount(0);
}


// ======================================================
// BAGIAN 7 - MELAKUKAN PROSES LOGIN OTOMATIS
// ======================================================

// Fungsi ini menerima tiga data.

// page merupakan halaman browser.
// nama merupakan username yang akan dicoba.
// kataSandi merupakan password yang akan dicoba.

// Fungsi ini dapat digunakan untuk akun valid,
// password salah, username kosong dan pengujian lainnya.
async function kirimLogin(
  page: Page,
  nama: string,
  kataSandi: string
) {

  // LANGKAH 1 - Mengisi username.

  // locator mencari kotak username.
  // fill memasukkan teks ke dalam kotak tersebut.
  await page.locator(kolomUsername).fill(nama);

  // LANGKAH 2 - Mengisi password.

  // Jika kataSandi berisi teks kosong,
  // kolom password akan dikosongkan.
  await page.locator(kolomPassword).fill(kataSandi);


  // LANGKAH 3 - Menyiapkan pemeriksaan hasil login.

  // Promise.all digunakan untuk menunggu beberapa proses
  // yang berjalan secara bersamaan.

  // Dalam bagian ini terdapat tiga pekerjaan.
  // Pertama menunggu jawaban API.
  // Kedua menunggu pesan alert.
  // Ketiga mengeklik tombol Login.

  // respons menyimpan jawaban HTTP dari API.
  // pesan menyimpan tulisan yang muncul pada alert.
  const [respons, pesan] = await Promise.all([

    // Menunggu jawaban dari server.
    page.waitForResponse(

      // Pastikan jawaban berasal dari alamat API login.

      // === digunakan untuk membandingkan dua nilai.
      // && berarti kedua kondisi harus terpenuhi.
      // POST merupakan metode pengiriman data ke server.
      (r) => r.url() === urlLogin
        && r.request().method() === 'POST',

      // Memberikan batas waktu menunggu selama 10 detik.
      { timeout: 10_000 },
    ),

    // Menunggu munculnya kotak pesan atau alert pada browser.
    page.waitForEvent('dialog', { timeout: 10_000 })
      .then(async (dialog) => {

        // Mengambil tulisan yang terdapat pada alert.
        const teks = dialog.message();

        // Mengeklik tombol OK pada alert secara otomatis.
        await dialog.accept();

        // Mengembalikan isi pesan untuk diperiksa.
        return teks;
      }),

    // Mengeklik tombol Login secara otomatis.
    // Pemeriksaan respons dan alert sudah dipersiapkan sebelumnya.
    tombolLogin(page).click(),
  ]);


  // LANGKAH 4 - Memeriksa apakah API memberikan jawaban.

  // respons.ok() memeriksa apakah status HTTP berhasil.
  // toBe(true) berarti hasil yang diharapkan adalah benar.

  // Contohnya server dapat menjawab dengan HTTP 200,
  // tetapi isi jawabannya menyatakan password salah.
  expect(
    respons.ok(),
    'HTTP login.php harus berhasil untuk pemeriksaan respons JSON'
  ).toBe(true);

  // Mengubah jawaban JSON menjadi data yang dapat dibaca program.

  // Contoh jawaban JSON
  // { result: 'success' }

  // Data tersebut nantinya dapat diakses melalui data.result.
  const data: ResponsLogin = await respons.json();

  // Mengembalikan dua hasil kepada fungsi yang memanggilnya.

  // data adalah jawaban dari API.
  // pesan adalah tulisan alert yang dilihat pengguna.
  return { data, pesan };
}


// ======================================================
// BAGIAN 8 - MEMERIKSA LOGIN YANG SEHARUSNYA DITOLAK
// ======================================================

// Fungsi ini digunakan untuk pengujian dengan data yang salah.

// Analoginya seperti mencoba membuka pintu dengan kunci salah.
// Pengujian berhasil apabila pintu tetap terkunci
// dan seluruh kondisi yang diharapkan terpenuhi.
async function cekLoginDitolak(
  page: Page,
  nama: string,
  kataSandi: string
) {

  // Memanggil fungsi kirimLogin yang dibuat sebelumnya.

  // Fungsi tersebut akan mengisi username dan password,
  // mengeklik Login dan mengambil hasilnya.
  const { data, pesan } = await kirimLogin(page, nama, kataSandi);

  // Memastikan result yang diberikan API berbentuk teks.
  expect(data.result).toEqual(expect.any(String));

  // Memastikan hasil login berbeda dari success.
  // not berarti membalik kondisi pemeriksaan.
  expect(data.result).not.toBe('success');

  // Memastikan API memberikan pesan kesalahan yang terisi.
  expect(data.message).toBeTruthy();

  // Memastikan pesan pada alert sama dengan pesan dari API.
  expect(pesan).toBe(data.message);

  // Memastikan pengguna masih melihat form login.
  // Kolom username dan password harus terlihat.
  // Tab Home harus tetap tidak ditemukan.
  await cekFormLogin(page);

  // Mengembalikan pesan agar dapat diperiksa oleh test case.
  return pesan;
}


// ======================================================
// BAGIAN 9 - MEMERIKSA LOGIN YANG SEHARUSNYA BERHASIL
// ======================================================

// Fungsi ini digunakan ketika pengguna diharapkan berhasil masuk.
async function masukDenganAkunUji(

  // Halaman browser yang digunakan.
  page: Page,

  // Menggunakan username dari uji-login.cmd secara otomatis
  // apabila username lain tidak diberikan.
  nama = username,

  // Menggunakan password dari uji-login.cmd secara otomatis
  // apabila password lain tidak diberikan.
  kataSandi = password,

) {

  // Melakukan proses login dan mengambil jawaban API serta alert.
  const { data, pesan } = await kirimLogin(page, nama, kataSandi);

  // Memastikan API memberikan jawaban success.
  expect(data.result).toBe('success');

  // Memastikan alert menampilkan tulisan success.
  expect(pesan).toBe('success');

  // Memastikan pengguna berhasil melihat tab Home.
  await expect(tabHome(page)).toBeVisible();

  // Memastikan kolom password sudah tidak ditemukan.
  // Hal ini menunjukkan form login sudah hilang.
  await expect(page.locator(kolomPassword)).toHaveCount(0);
}


// ======================================================
// BAGIAN 10 - PERSIAPAN SEBELUM SETIAP TEST CASE
// ======================================================

// beforeEach merupakan perintah yang dijalankan
// sebelum setiap test case dimulai.

// Analoginya seperti menyiapkan meja dan lembar ujian
// sebelum setiap peserta mulai mengerjakan soal.

// Contohnya sebelum TC-LGN-01 dijalankan,
// beforeEach akan dipanggil terlebih dahulu.
// Hal yang sama berlaku untuk TC-LGN-02 dan seterusnya.
test.beforeEach(async ({ page }) => {

  // Memeriksa apakah username atau password masih kosong.

  // ! berarti kebalikan kondisi.
  // || berarti salah satu kondisi terpenuhi.
  if (!username || !password) {

    // Menghentikan persiapan tes dan memberikan pesan kesalahan.
    throw new Error(
      'Jalankan tes melalui uji-login.cmd untuk memakai akun demo.'
    );
  }

  // Membuka alamat aplikasi pada browser.

  // /home digabungkan dengan baseURL dari playwright.config.ts.
  // Hasilnya adalah http://localhost:4200/home.

  // domcontentloaded berarti menunggu HTML awal selesai dibaca.
  await page.goto('/home', { waitUntil: 'domcontentloaded' });

  // Memastikan form login sudah tersedia sebelum pengujian.
  await cekFormLogin(page);
});


// ======================================================
// BAGIAN 11 - PENGUJIAN LOGIN DAN AUTHENTICATION
// ======================================================

// Pada bagian ini terdapat 8 test case utama.

// test digunakan untuk membuat satu kasus pengujian.

// Urutan contoh pengujian login valid
// 1. beforeEach dijalankan.
// 2. Form login diperiksa.
// 3. masukDenganAkunUji dipanggil.
// 4. kirimLogin dipanggil.
// 5. Username dan password diisi.
// 6. Tombol Login diklik.
// 7. Jawaban API dan alert diperiksa.
// 8. Tab Home diperiksa.
// 9. Playwright menentukan hasil pengujian.


// ------------------------------------------------------
// TC-LGN-01 - AKUN VALID
// ------------------------------------------------------

// Tujuan pengujian ini adalah memastikan pengguna
// yang memiliki username dan password benar dapat masuk.
test('TC-LGN-01 | Akun valid bisa masuk', async ({ page }) => {

  // Memanggil fungsi login menggunakan akun demo.

  // Username dan password otomatis diambil dari uji-login.cmd.
  // Jika seluruh pemeriksaan sesuai maka test dinyatakan Passed.
  await masukDenganAkunUji(page);
});


// ------------------------------------------------------
// TC-LGN-02 - PASSWORD SALAH
// ------------------------------------------------------

// Menguji apakah aplikasi menolak password yang salah.
test('TC-LGN-02 | Password salah ditolak', async ({ page }) => {

  // Menggunakan username yang benar.

  // Password asli ditambahkan tulisan _salah
  // agar password yang dimasukkan menjadi salah.
  const pesan = await cekLoginDitolak(
    page,
    username,
    password + '_salah'
  );

  // Memastikan pesan kesalahan yang muncul sesuai harapan.
  expect(pesan).toBe(pesanDitolak);
});


// ------------------------------------------------------
// TC-LGN-03 - PASSWORD KOSONG
// ------------------------------------------------------

// Menguji apakah aplikasi menolak login dengan password kosong.
test('TC-LGN-03 | Password kosong ditolak', async ({ page }) => {

  // Menggunakan username yang benar.

  // Dua tanda kutip tanpa isi berarti teks kosong.
  // Dengan demikian password tidak diisi.
  const pesan = await cekLoginDitolak(page, username, '');

  // Memeriksa apakah pesan yang muncul sama dengan pesanDitolak.

  // Pemeriksaan ini yang gagal pada hasil pengujian sebelumnya.
  // Aplikasi sudah menolak login, tetapi teks pesan
  // yang muncul berbeda dari teks yang diharapkan script.
  expect(pesan).toBe(pesanDitolak);
});


// ------------------------------------------------------
// TC-LGN-04 - USERNAME KOSONG
// ------------------------------------------------------

// Menguji apakah aplikasi menolak username kosong.
test('TC-LGN-04 | Username kosong ditolak', async ({ page }) => {

  // Username dikosongkan menggunakan ''.
  // Password tetap menggunakan password akun demo.
  await cekLoginDitolak(page, '', password);
});


// ------------------------------------------------------
// TC-LGN-05 - SESSION DAN LOGOUT
// ------------------------------------------------------

// Session merupakan kondisi ketika pengguna sudah login.

// Pengujian ini memeriksa apakah pengguna tetap masuk
// setelah halaman dimuat ulang dan keluar setelah logout.
test('TC-LGN-05 | Sesi bertahan saat reload dan berakhir saat logout', async ({ page }) => {

  // LANGKAH 1 - Login menggunakan akun yang benar.
  await masukDenganAkunUji(page);

  // LANGKAH 2 - Melakukan refresh halaman seperti menekan F5.
  await page.reload({ waitUntil: 'domcontentloaded' });

  // LANGKAH 3 - Memastikan tab Home masih terlihat.
  // Artinya tampilan pengguna yang sudah login masih bertahan.
  await expect(tabHome(page)).toBeVisible();

  // LANGKAH 4 - Mencari dan mengeklik tombol menu.
  await page.locator('app-home ion-menu-button').click();

  // LANGKAH 5 - Mencari tombol pada menu.
  await page.locator('ion-menu ion-button')

    // Memilih tombol yang memiliki tulisan Logout.
    .filter({ hasText: /^\s*Logout\s*$/i })

    // Mengeklik tombol Logout.
    .click();

  // LANGKAH 6 - Memastikan form login muncul kembali.
  await cekFormLogin(page);

  // LANGKAH 7 - Melakukan refresh setelah logout.
  await page.reload({ waitUntil: 'domcontentloaded' });

  // LANGKAH 8 - Memastikan pengguna tetap berada di form login.
  await cekFormLogin(page);
});


// ------------------------------------------------------
// TC-LGN-06 - USERNAME TIDAK TERDAFTAR
// ------------------------------------------------------

// Menguji apakah aplikasi menolak akun yang tidak dikenal.
test('TC-LGN-06 | Username tak terdaftar ditolak', async ({ page }) => {

  // Menggunakan username yang sudah disiapkan pada bagian awal.
  // Username tersebut adalah sqt_auth_unknown.

  // Password tetap menggunakan password akun demo.
  await cekLoginDitolak(page, namaTidakTerdaftar, password);
});


// ------------------------------------------------------
// TC-LGN-07 - KEGAGALAN KONEKSI
// ------------------------------------------------------

// Menguji kondisi ketika terjadi kegagalan koneksi
// saat pengguna mencoba melakukan login.
test('TC-LGN-07 | Kegagalan koneksi mempertahankan formulir login', async ({ page }) => {

  // Mengisi username yang benar.
  await page.locator(kolomUsername).fill(username);

  // Mengisi password yang benar.
  await page.locator(kolomPassword).fill(password);

  // page.route digunakan untuk menangani permintaan jaringan.

  // route.abort digunakan untuk menggagalkan permintaan login.

  // Dengan demikian kita dapat menyimulasikan koneksi gagal
  // tanpa perlu mematikan WiFi komputer secara manual.
  await page.route(urlLogin, (route) => route.abort('failed'));

  // Menunggu kegagalan permintaan sambil mengeklik Login.
  await Promise.all([

    // Menunggu kejadian ketika permintaan jaringan gagal.
    page.waitForEvent('requestfailed', {

      // Memastikan permintaan yang gagal berasal dari API login.

      // predicate digunakan untuk menentukan kondisi
      // permintaan yang ingin diperiksa.
      predicate: (r) =>
        r.url() === urlLogin && r.method() === 'POST',

      // Maksimal menunggu selama 10 detik.
      timeout: 10_000,
    }),

    // Mengeklik tombol Login.
    tombolLogin(page).click(),
  ]);

  // Memastikan form login masih terlihat
  // setelah permintaan ke server gagal.
  await cekFormLogin(page);
});


// ------------------------------------------------------
// TC-LGN-08 - USERNAME BERISI TIGA SPASI
// ------------------------------------------------------

// Menguji username yang hanya berisi karakter spasi.
test('TC-LGN-08 | Username tiga spasi ditolak', async ({ page }) => {

  // Terdapat tiga karakter spasi di antara tanda kutip.

  // Password tetap menggunakan password akun demo.
  // Aplikasi diharapkan menolak percobaan login ini.
  await cekLoginDitolak(page, '   ', password);
});


// ======================================================
// BAGIAN 12 - BOUNDARY VALUE ANALYSIS ATAU BVA
// ======================================================

// BVA merupakan teknik pengujian terhadap nilai batas.

// Contohnya jika batas panjang username adalah 30 karakter,
// kita dapat mencoba 30 karakter dan 31 karakter.

// Pada pengujian ini digunakan simulasi API.

// Artinya Playwright menyediakan jawaban API buatan
// untuk menguji cara aplikasi menangani data tersebut.

// Hasilnya menunjukkan perilaku aplikasi dalam simulasi.
// Validasi panjang oleh server asli masih memerlukan
// pengujian dengan data akun yang benar-benar terdaftar.


// Menyimpan seluruh skenario BVA dalam sebuah array.

// Array adalah kumpulan data yang disimpan dalam satu variabel.

// id merupakan kode test case.
// kolom merupakan bagian yang akan diuji.
// panjang merupakan jumlah karakter yang akan dimasukkan.
// akun merupakan nama data akun simulasi.
// diterima merupakan hasil yang diharapkan.

// true berarti diharapkan berhasil masuk.
// false berarti diharapkan ditolak.
const kasusBvaLogin = [

  // TC-BVA-06
  // Menguji batas minimum username sebanyak 1 karakter.
  {
    id: 'TC-BVA-06',
    kolom: 'username',
    panjang: 1,
    akun: 'USERNAME_1',
    diterima: true
  },

  // TC-BVA-07
  // Menguji batas maksimum username sebanyak 30 karakter.
  {
    id: 'TC-BVA-07',
    kolom: 'username',
    panjang: 30,
    akun: 'USERNAME_30',
    diterima: true
  },

  // TC-BVA-08
  // Menguji username yang melebihi batas sebanyak 1 karakter.
  // Total panjang username adalah 31 karakter.
  {
    id: 'TC-BVA-08',
    kolom: 'username',
    panjang: 31,
    akun: 'USERNAME_30',
    diterima: false
  },

  // TC-BVA-09
  // Menguji batas minimum password sebanyak 1 karakter.
  {
    id: 'TC-BVA-09',
    kolom: 'password',
    panjang: 1,
    akun: 'PASSWORD_1',
    diterima: true
  },

  // TC-BVA-10
  // Menguji batas maksimum password sebanyak 255 karakter.
  {
    id: 'TC-BVA-10',
    kolom: 'password',
    panjang: 255,
    akun: 'PASSWORD_255',
    diterima: true
  },

  // TC-BVA-11
  // Menguji password yang melebihi batas sebanyak 1 karakter.
  // Total panjang password adalah 256 karakter.
  {
    id: 'TC-BVA-11',
    kolom: 'password',
    panjang: 256,
    akun: 'PASSWORD_255',
    diterima: false
  },

// as const membantu TypeScript mempertahankan nilai
// dan jenis data yang sudah ditentukan dalam daftar.
] as const;


// ======================================================
// BAGIAN 13 - MENYIAPKAN AKUN SIMULASI BVA
// ======================================================

// Menyimpan empat akun simulasi untuk enam test case BVA.

// Analoginya seperti membuat daftar peserta ujian latihan.
// Peserta dianggap terdaftar apabila datanya sesuai
// dengan daftar yang sudah kita buat.
const akunBva = {

  // Akun pertama menggunakan username 1 karakter.
  USERNAME_1: {
    nama: 'a',
    sandi: 'uji-user-1'
  },

  // Akun kedua menggunakan username 30 karakter.
  USERNAME_30: {

    // repeat digunakan untuk mengulang suatu karakter.
    // Huruf a akan dibuat sebanyak 30 kali secara otomatis.
    nama: 'a'.repeat(30),

    // Password simulasi untuk akun tersebut.
    sandi: 'uji-user-30'
  },

  // Akun ketiga menggunakan password 1 karakter.
  PASSWORD_1: {
    nama: 'bva_sandi_pendek',
    sandi: 'p'
  },

  // Akun keempat menggunakan password 255 karakter.
  PASSWORD_255: {
    nama: 'bva_sandi_panjang',

    // Mengulang huruf p sebanyak 255 kali.
    // Kita tidak perlu mengetik password sepanjang itu secara manual.
    sandi: 'p'.repeat(255)
  },
};


// ======================================================
// BAGIAN 14 - MEMBUAT ENAM TEST CASE BVA SECARA OTOMATIS
// ======================================================

// for digunakan untuk melakukan perulangan.

// kasusBvaLogin berisi enam data skenario.

// Setiap perulangan mengambil satu skenario dan membuat
// satu test case Playwright.

// Dengan demikian kita cukup menulis satu alur pengujian
// untuk menangani enam kondisi yang berbeda.
for (const kasus of kasusBvaLogin) {

  // Membuat judul test case berdasarkan data yang sedang dibaca.

  // ${} digunakan untuk memasukkan nilai variabel ke dalam tulisan.

  // Contoh hasil judul
  // TC-BVA-06 | username 1 karakter (simulasi API)
  test(`${kasus.id} | ${kasus.kolom} ${kasus.panjang} karakter (simulasi API)`, async ({ page }) => {

    // Mengambil username dan password dari daftar akun simulasi.

    // Contohnya ketika kasus.akun berisi USERNAME_1,
    // program mengambil nama a dan sandi uji-user-1.
    const { nama, sandi } = akunBva[kasus.akun];


    // Menentukan username yang akan digunakan untuk pengujian.

    // !kasus.diterima berarti kasus diharapkan ditolak.
    // && berarti kedua kondisi harus terpenuhi.
    // ? dan : merupakan bentuk singkat dari if dan else.

    // Jika username diharapkan ditolak karena melebihi batas,
    // tambahkan satu huruf a pada username yang sudah ada.

    // Contohnya 30 karakter ditambah 1 menjadi 31 karakter.
    // Jika kondisi tidak terpenuhi maka gunakan username awal.
    const namaUji =
      !kasus.diterima && kasus.kolom === 'username'
        ? nama + 'a'
        : nama;


    // Menentukan password yang akan digunakan untuk pengujian.

    // Jika password diharapkan ditolak karena melebihi batas,
    // tambahkan satu huruf a pada password yang sudah ada.

    // Contohnya 255 karakter ditambah 1 menjadi 256 karakter.
    const sandiUji =
      !kasus.diterima && kasus.kolom === 'password'
        ? sandi + 'a'
        : sandi;


    // Memeriksa jumlah karakter sebelum melakukan login.

    // Jika yang diuji username maka periksa panjang namaUji.
    // Jika yang diuji password maka periksa panjang sandiUji.

    // toHaveLength digunakan untuk memeriksa jumlah karakter.
    expect(
      kasus.kolom === 'username' ? namaUji : sandiUji
    ).toHaveLength(kasus.panjang);


    // Menyiapkan tempat penyimpanan data yang dikirim aplikasi.

    // let digunakan karena nilai variabel ini akan diperbarui.

    // URLSearchParams membantu membaca pasangan nama dan nilai
    // yang terdapat dalam data formulir.
    let formTerkirim = new URLSearchParams();


    // ==================================================
    // BAGIAN 15 - MELAKUKAN SIMULASI API
    // ==================================================

    // page.route digunakan untuk menangani permintaan login
    // yang dilakukan aplikasi selama pengujian BVA.

    // Analoginya seperti membuat petugas pemeriksa latihan.
    // Petugas tersebut memiliki daftar akun simulasi sendiri.
    await page.route(urlLogin, async (route) => {

      // Mengambil data yang dikirim aplikasi saat Login diklik.

      // request() mengambil permintaan dari aplikasi.
      // postData() mengambil isi data yang dikirim.
      // URLSearchParams memisahkan username dan password.
      formTerkirim = new URLSearchParams(
        route.request().postData() ?? ''
      );


      // Memeriksa apakah akun yang dikirim terdapat
      // pada daftar akun simulasi yang sudah dibuat.

      // Object.values mengambil seluruh data akun simulasi.

      // some digunakan untuk mencari minimal satu akun
      // yang memenuhi kondisi pemeriksaan.
      const cocok = Object.values(akunBva).some(

        // Memeriksa apakah username sesuai dengan daftar akun.
        (akun) => akun.nama === formTerkirim.get('username')

          // Memeriksa apakah password juga sesuai
          // dengan akun yang sama.
          && akun.sandi === formTerkirim.get('password'),
      );


      // route.fulfill digunakan untuk memberikan jawaban API
      // yang dibuat oleh Playwright selama simulasi.

      // Aplikasi akan menerima jawaban tersebut
      // dan memprosesnya seperti respons login.
      await route.fulfill({

        // Mengizinkan browser membaca respons simulasi
        // dari alamat yang berbeda.
        headers: {
          'access-control-allow-origin': '*'
        },

        // Menentukan jawaban berdasarkan kecocokan akun.

        // Jika username dan password sesuai daftar simulasi,
        // berikan jawaban success dan nama pengguna.

        // Jawaban success dan fullname inilah yang membuat
        // aplikasi menampilkan halaman Home pada simulasi BVA.

        // Jika data tidak cocok, berikan jawaban error
        // beserta pesan penolakan.
        json: cocok
          ? {
              result: 'success',
              fullname: 'Akun Uji BVA'
            }
          : {
              result: 'error',
              message: pesanDitolak
            },
      });
    });


    // ==================================================
    // BAGIAN 16 - MEMERIKSA HASIL PENGUJIAN BVA
    // ==================================================

    // Memeriksa hasil yang diharapkan dari skenario.

    // Jika diterima bernilai true,
    // jalankan pemeriksaan login berhasil.
    if (kasus.diterima) {

      // Memanggil fungsi login dengan akun simulasi.

      // Memeriksa jawaban success, alert,
      // munculnya Home dan hilangnya form password.
      await masukDenganAkunUji(page, namaUji, sandiUji);

    } else {

      // Jika diterima bernilai false,
      // jalankan pemeriksaan login ditolak.

      // Memastikan pengguna tetap berada di halaman login.
      const pesan = await cekLoginDitolak(
        page,
        namaUji,
        sandiUji
      );

      // Memastikan pesan kesalahan sesuai harapan.
      expect(pesan).toBe(pesanDitolak);
    }


    // ==================================================
    // BAGIAN 17 - MEMERIKSA DATA YANG TERKIRIM
    // ==================================================

    // Memastikan username yang dikirim aplikasi
    // sama persis dengan username yang dimasukkan Playwright.

    // Contohnya jika dimasukkan 31 karakter,
    // periksa apakah semua 31 karakter benar-benar terkirim.
    expect(formTerkirim.get('username')).toBe(namaUji);

    // Memastikan password yang dikirim aplikasi
    // sama persis dengan password yang dimasukkan Playwright.

    // Pemeriksaan ini dapat mendeteksi apabila aplikasi
    // memotong sebagian karakter password.
    expect(formTerkirim.get('password')).toBe(sandiUji);

  });
}


// ======================================================
// AKHIR SCRIPT PENGUJIAN AUTHENTICATION
// ======================================================

// Jumlah pengujian utama sebanyak 8 test case.
// Jumlah pengujian BVA sebanyak 6 test case.
// Total keseluruhan sebanyak 14 test case.

// Passed berarti seluruh pemeriksaan pada test case terpenuhi.

// Failed berarti terdapat pemeriksaan yang gagal
// atau terjadi masalah saat menjalankan test case.

// Skipped berarti test case dilewati.

// Playwright akan membuat laporan sesuai pengaturan
// yang terdapat dalam playwright.config.ts.

// Laporan HTML dapat ditemukan pada
// week2/playwright-report/index.html