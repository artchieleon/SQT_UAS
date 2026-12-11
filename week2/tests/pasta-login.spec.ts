import { expect, test, type Page } from '@playwright/test';

const username = process.env.PASTA_TEST_USERNAME ?? '';
const password = process.env.PASTA_TEST_PASSWORD ?? '';
const urlLogin = 'https://ubaya.fun/hybrid/160424107/login.php';
const namaTidakTerdaftar = 'sqt_auth_unknown';
const kolomUsername = 'ion-input[label="Username"] input';
const kolomPassword = 'ion-input[label="Password"] input';
const pesanDitolak = 'Username atau password salah';

type ResponsLogin = {
  result: string;
  message?: string;
};

function tombolLogin(page: Page) {
  return page.locator('ion-button').filter({ hasText: /^\s*Login\s*$/i });
}

function tabHome(page: Page) {
  return page.locator('ion-tab-bar.app-footer-tabs ion-tab-button')
    .filter({ hasText: /^\s*Home\s*$/i });
}

async function cekFormLogin(page: Page) {
  await expect(page.locator(kolomUsername)).toBeVisible();
  await expect(page.locator(kolomPassword)).toBeVisible();
  await expect(tabHome(page)).toHaveCount(0);
}

async function kirimLogin(page: Page, nama: string, kataSandi: string) {
  await page.locator(kolomUsername).fill(nama);
  await page.locator(kolomPassword).fill(kataSandi);

  const [respons, pesan] = await Promise.all([
    page.waitForResponse(
      (r) => r.url() === urlLogin && r.request().method() === 'POST',
      { timeout: 10_000 },
    ),
    page.waitForEvent('dialog', { timeout: 10_000 }).then(async (dialog) => {
      const teks = dialog.message();
      await dialog.accept();
      return teks;
    }),
    tombolLogin(page).click(),
  ]);

  expect(respons.ok(), 'HTTP login.php harus berhasil untuk pemeriksaan respons JSON').toBe(true);
  const data: ResponsLogin = await respons.json();
  return { data, pesan };
}

async function cekLoginDitolak(page: Page, nama: string, kataSandi: string) {
  const { data, pesan } = await kirimLogin(page, nama, kataSandi);
  expect(data.result).toEqual(expect.any(String));
  expect(data.result).not.toBe('success');
  expect(data.message).toBeTruthy();
  expect(pesan).toBe(data.message);
  await cekFormLogin(page);
  return pesan;
}

async function masukDenganAkunUji(
  page: Page,
  nama = username,
  kataSandi = password,
) {
  const { data, pesan } = await kirimLogin(page, nama, kataSandi);
  expect(data.result).toBe('success');
  expect(pesan).toBe('success');
  await expect(tabHome(page)).toBeVisible();
  await expect(page.locator(kolomPassword)).toHaveCount(0);
}

test.beforeEach(async ({ page }) => {
  if (!username || !password) {
    throw new Error('Jalankan tes melalui uji-login.cmd untuk memakai akun demo.');
  }

  await page.goto('/home', { waitUntil: 'domcontentloaded' });
  await cekFormLogin(page);
});

test('TC-LGN-01 | Akun valid bisa masuk', async ({ page }) => {
  await masukDenganAkunUji(page);
});

test('TC-LGN-02 | Password salah ditolak', async ({ page }) => {
  const pesan = await cekLoginDitolak(page, username, password + '_salah');
  expect(pesan).toBe(pesanDitolak);
});

test('TC-LGN-03 | Password kosong ditolak', async ({ page }) => {
  const pesan = await cekLoginDitolak(page, username, '');
  expect(pesan).toBe(pesanDitolak);
});

test('TC-LGN-04 | Username kosong ditolak', async ({ page }) => {
  await cekLoginDitolak(page, '', password);
});

test('TC-LGN-05 | Sesi bertahan saat reload dan berakhir saat logout', async ({ page }) => {
  await masukDenganAkunUji(page);
  await page.reload({ waitUntil: 'domcontentloaded' });
  await expect(tabHome(page)).toBeVisible();

  await page.locator('app-home ion-menu-button').click();
  await page.locator('ion-menu ion-button')
    .filter({ hasText: /^\s*Logout\s*$/i })
    .click();
  await cekFormLogin(page);

  await page.reload({ waitUntil: 'domcontentloaded' });
  await cekFormLogin(page);
});

test('TC-LGN-06 | Username tak terdaftar ditolak', async ({ page }) => {
  await cekLoginDitolak(page, namaTidakTerdaftar, password);
});

test('TC-LGN-07 | Kegagalan koneksi mempertahankan formulir login', async ({ page }) => {
  await page.locator(kolomUsername).fill(username);
  await page.locator(kolomPassword).fill(password);
  await page.route(urlLogin, (route) => route.abort('failed'));

  await Promise.all([
    page.waitForEvent('requestfailed', {
      predicate: (r) => r.url() === urlLogin && r.method() === 'POST',
      timeout: 10_000,
    }),
    tombolLogin(page).click(),
  ]);

  await cekFormLogin(page);
});

test('TC-LGN-08 | Username tiga spasi ditolak', async ({ page }) => {
  await cekLoginDitolak(page, '   ', password);
});

const kasusBvaLogin = [
  { id: 'TC-BVA-06', kolom: 'username', panjang: 1, akun: 'USERNAME_1', diterima: true },
  { id: 'TC-BVA-07', kolom: 'username', panjang: 30, akun: 'USERNAME_30', diterima: true },
  { id: 'TC-BVA-08', kolom: 'username', panjang: 31, akun: 'USERNAME_30', diterima: false },
  { id: 'TC-BVA-09', kolom: 'password', panjang: 1, akun: 'PASSWORD_1', diterima: true },
  { id: 'TC-BVA-10', kolom: 'password', panjang: 255, akun: 'PASSWORD_255', diterima: true },
  { id: 'TC-BVA-11', kolom: 'password', panjang: 256, akun: 'PASSWORD_255', diterima: false },
] as const;

const akunBva = {
  USERNAME_1: { nama: 'a', sandi: 'uji-user-1' },
  USERNAME_30: { nama: 'a'.repeat(30), sandi: 'uji-user-30' },
  PASSWORD_1: { nama: 'bva_sandi_pendek', sandi: 'p' },
  PASSWORD_255: { nama: 'bva_sandi_panjang', sandi: 'p'.repeat(255) },
};

for (const kasus of kasusBvaLogin) {
  test(`${kasus.id} | ${kasus.kolom} ${kasus.panjang} karakter (simulasi API)`, async ({ page }) => {
    const { nama, sandi } = akunBva[kasus.akun];
    const namaUji = !kasus.diterima && kasus.kolom === 'username' ? nama + 'a' : nama;
    const sandiUji = !kasus.diterima && kasus.kolom === 'password' ? sandi + 'a' : sandi;
    expect(kasus.kolom === 'username' ? namaUji : sandiUji).toHaveLength(kasus.panjang);

    let formTerkirim = new URLSearchParams();

    await page.route(urlLogin, async (route) => {
      formTerkirim = new URLSearchParams(route.request().postData() ?? '');

      const cocok = Object.values(akunBva).some(
        (akun) => akun.nama === formTerkirim.get('username')
          && akun.sandi === formTerkirim.get('password'),
      );

      await route.fulfill({
        headers: { 'access-control-allow-origin': '*' },
        json: cocok
          ? { result: 'success', fullname: 'Akun Uji BVA' }
          : { result: 'error', message: pesanDitolak },
      });
    });

    if (kasus.diterima) {
      await masukDenganAkunUji(page, namaUji, sandiUji);
    } else {
      const pesan = await cekLoginDitolak(page, namaUji, sandiUji);
      expect(pesan).toBe(pesanDitolak);
    }

    expect(formTerkirim.get('username')).toBe(namaUji);
    expect(formTerkirim.get('password')).toBe(sandiUji);
  });
}