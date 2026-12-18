import { test, expect } from '@playwright/test';

const username = process.env.PASTA_TEST_USERNAME ?? '';
const password = process.env.PASTA_TEST_PASSWORD ?? '';

const API = 'https://ubaya.fun/hybrid/160424107';
const GAMBAR_VALID = `${API}/images/test11.png`;
const HARGA_VALID = '46000';

const TAG = `SQT${Date.now()}`;

const KOLOM_NAMA = 'ion-input[label="Pasta Name"] input';
const KOLOM_HARGA = 'ion-select[label="Price"]';
const KOLOM_DESKRIPSI = 'ion-textarea[label="Description"] textarea';
const KOLOM_URL = 'ion-input[label="URL"] input';
const TOMBOL_SUBMIT = '#btnsubmit';

test.describe.configure({ mode: 'default', timeout: 45000 });
test.use({ actionTimeout: 8000, navigationTimeout: 15000 });

test.beforeEach(() => {
  if (!username || !password) {
    throw new Error('Isi dulu PASTA_TEST_USERNAME dan PASTA_TEST_PASSWORD.');
  }
});

test.afterAll(async ({ request }) => {
  const res = await request.get(`${API}/pastas.php`);
  const semuaMenu = await res.json();

  for (const menu of semuaMenu) {
    const dataUji = String(menu.name).includes(TAG) || String(menu.description).includes(TAG);
    if (dataUji) {
      await request.post(`${API}/delete_pasta.php`, { form: { id: String(menu.id) } });
    }
  }
});

function buatTeks(panjang: number, awal: string): string {
  return `${awal}-`.padEnd(panjang, 'x').slice(0, panjang);
}

async function login(page) {
  await page.goto('/home');
  await page.locator('ion-input[label="Username"] input').fill(username);
  await page.locator('ion-input[label="Password"] input').fill(password);

  page.once('dialog', (dialog) => dialog.accept());
  await page.locator('ion-button').filter({ hasText: /^login$/i }).click();

  await expect(page.locator('ion-tab-button', { hasText: 'Home' }).first()).toBeVisible();
}

async function bukaFormTambah(page) {
  await login(page);
  await page.goto('/newpasta');
  await expect(page.locator(KOLOM_NAMA)).toBeVisible();
}

async function pilihHarga(page, harga: string) {
  await page.locator(KOLOM_HARGA).click();
  await page.getByRole('radio', { name: harga, exact: true }).click();

  const tombolOk = page.getByRole('button', { name: /^ok$/i }).last();
  if (await tombolOk.isVisible().catch(() => false)) {
    await tombolOk.click();
  }

  await expect(page.locator(KOLOM_HARGA)).toHaveJSProperty('value', Number(harga));
}

async function isiForm(page, nama: string, deskripsi: string, url: string) {
  await page.locator(KOLOM_NAMA).fill(nama);
  await pilihHarga(page, HARGA_VALID);
  await page.locator(KOLOM_DESKRIPSI).fill(deskripsi);
  await page.locator(KOLOM_URL).fill(url);
}

async function submit(page): Promise<string | null> {
  const daftarAlert: string[] = [];
  page.on('dialog', async (dialog) => {
    daftarAlert.push(dialog.message());
    await dialog.accept();
  });

  const tungguRespons = page
    .waitForResponse((r) => r.url().includes('new_pasta.php'), { timeout: 8000 })
    .catch(() => null);

  await page.locator(TOMBOL_SUBMIT).dispatchEvent('click');

  const respons = await tungguRespons;
  const teksServer = respons ? await respons.text() : null;
  await page.waitForTimeout(1000);

  await test.info().attach('respons-server', { body: teksServer ?? '(tidak ada)', contentType: 'text/plain' });
  await test.info().attach('semua-alert', { body: daftarAlert.join('\n') || '(tidak ada)', contentType: 'text/plain' });

  let pesan: string | null = daftarAlert.length > 0 ? daftarAlert[daftarAlert.length - 1] : null;
  try {
    const data = JSON.parse(teksServer ?? '');
    pesan = data.result === 'success' ? 'success' : (data.message ?? pesan);
  } catch {
  }
  return pesan;
}

async function ambilSemuaMenu(request) {
  const res = await request.get(`${API}/pastas.php`);
  return await res.json();
}

async function cariMenu(request, cocok: (menu: any) => boolean) {
  for (let percobaan = 0; percobaan < 5; percobaan++) {
    const menu = (await ambilSemuaMenu(request)).find(cocok);
    if (menu) return menu;
    await new Promise((selesai) => setTimeout(selesai, 1500));
  }
  return undefined;
}

async function cekDiDaftarPasta(page, nama: string) {
  await page.goto('/pasta');
  await expect(page.locator('ion-accordion ion-label', { hasText: nama }).first()).toBeVisible();
}

async function screenshot(page, label: string) {
  await test.info().attach(label, { body: await page.screenshot(), contentType: 'image/png' });
}

test.describe('Create Pasta', () => {

  test('TC-CRT-01 - Create pasta semua isian valid', async ({ page, request }) => {
    const nama = `Spicy Carbonara ${TAG}a1`;

    await bukaFormTambah(page);
    await isiForm(page, nama, 'Pasta pedas dengan saus carbonara', GAMBAR_VALID);
    await submit(page);
    await screenshot(page, 'setelah-submit');

    const menu = await cariMenu(request, (m) => m.name === nama);
    expect(menu, 'menu harus ada di database').toBeTruthy();
    expect(Number(menu.price)).toBe(Number(HARGA_VALID));

    await cekDiDaftarPasta(page, nama);
    await screenshot(page, 'daftar-pasta');
  });

  test('TC-CRT-02 - Create pasta nama kosong ditolak', async ({ page, request }) => {
    const penanda = `CRT02 ${TAG}a2`;

    await bukaFormTambah(page);
    await isiForm(page, '', penanda, GAMBAR_VALID);
    const pesan = await submit(page);
    await screenshot(page, 'setelah-submit-nama-kosong');

    expect(pesan, 'server harus memberi pesan penolakan').not.toBeNull();
    expect(pesan).not.toBe('success');

    const semuaMenu = await ambilSemuaMenu(request);
    const adaMenu = semuaMenu.some((m) => String(m.description).includes(penanda));
    expect(adaMenu, 'menu tanpa nama tidak boleh tersimpan').toBe(false);
  });

  test('TC-CRT-03 - Create pasta URL gambar kosong ditolak', async ({ page, request }) => {
    const nama = `NoUrl ${TAG}a3`;

    await bukaFormTambah(page);
    await isiForm(page, nama, 'Tanpa URL gambar', '');
    const pesan = await submit(page);
    await screenshot(page, 'setelah-submit-url-kosong');

    expect(pesan, 'server harus memberi pesan penolakan').not.toBeNull();
    expect(pesan).not.toBe('success');

    const semuaMenu = await ambilSemuaMenu(request);
    const adaMenu = semuaMenu.some((m) => m.name === nama);
    expect(adaMenu, 'menu tanpa URL gambar tidak boleh tersimpan').toBe(false);
  });

  test('TC-BVA-01 - Nama tepat 50 karakter diterima', async ({ page, request }) => {
    const nama = buatTeks(50, `${TAG}b1`);
    expect(nama).toHaveLength(50);

    await bukaFormTambah(page);
    await isiForm(page, nama, 'Batas nama 50', GAMBAR_VALID);
    await submit(page);
    await screenshot(page, 'nama-50-karakter');

    const menu = await cariMenu(request, (m) => m.name === nama);
    expect(menu, 'nama 50 karakter harus tersimpan utuh').toBeTruthy();

    await cekDiDaftarPasta(page, nama);
  });

  test('TC-BVA-02 - Nama 51 karakter ditolak atau dibatasi', async ({ page, request }) => {
    const nama = buatTeks(51, `${TAG}b2`);
    expect(nama).toHaveLength(51);

    await bukaFormTambah(page);
    await isiForm(page, nama, 'Batas nama 51', GAMBAR_VALID);
    const pesan = await submit(page);
    await screenshot(page, 'nama-51-karakter');

    const semuaMenu = await ambilSemuaMenu(request);

    expect(semuaMenu.some((m) => m.name === nama), 'nama 51 karakter tidak boleh tersimpan utuh').toBe(false);

    const menuTerpotong = semuaMenu.find((m) => String(m.name).includes(`${TAG}b2`));
    if (menuTerpotong) {
      expect(String(menuTerpotong.name).length).toBeLessThanOrEqual(50);
    } else {
      expect(pesan).not.toBe('success');
    }
  });

  test('TC-BVA-03 - Deskripsi tepat 500 karakter diterima', async ({ page, request }) => {
    const nama = `Desc500 ${TAG}b3`;
    const deskripsi = buatTeks(500, 'D500');
    expect(deskripsi).toHaveLength(500);

    await bukaFormTambah(page);
    await isiForm(page, nama, deskripsi, GAMBAR_VALID);
    await submit(page);
    await screenshot(page, 'deskripsi-500-karakter');

    const menu = await cariMenu(request, (m) => m.name === nama);
    expect(menu, 'menu deskripsi 500 karakter harus tersimpan').toBeTruthy();
    expect(String(menu.description)).toHaveLength(500);

    await cekDiDaftarPasta(page, nama);
  });

  test('TC-BVA-04 - Deskripsi 501 karakter ditolak atau dibatasi', async ({ page, request }) => {
    const nama = `Desc501 ${TAG}b4`;
    const deskripsi = buatTeks(501, 'D501');
    expect(deskripsi).toHaveLength(501);

    await bukaFormTambah(page);
    await isiForm(page, nama, deskripsi, GAMBAR_VALID);
    const pesan = await submit(page);
    await screenshot(page, 'deskripsi-501-karakter');

    const semuaMenu = await ambilSemuaMenu(request);
    const menu = semuaMenu.find((m) => m.name === nama);

    if (menu) {
      expect(String(menu.description).length).toBeLessThanOrEqual(500);
    } else {
      expect(pesan).not.toBe('success');
    }
  });

  test('TC-CRT-04 - Harga hanya angka (dropdown), huruf tidak dapat dimasukkan', async ({ page }) => {
    await bukaFormTambah(page);

    await expect(page.locator('ion-input[label="Price"]')).toHaveCount(0);

    await page.locator(KOLOM_HARGA).click();
    const semuaOpsi = page.getByRole('radio');
    await expect(semuaOpsi.first()).toBeVisible();

    const teksOpsi = (await semuaOpsi.allInnerTexts()).map((t) => t.trim()).filter((t) => t !== '');
    expect(teksOpsi.length).toBeGreaterThan(0);

    for (const teks of teksOpsi) {
      expect(teks, `opsi harga "${teks}" harus angka`).toMatch(/^\d+$/);
    }
    await screenshot(page, 'opsi-harga');
  });
});