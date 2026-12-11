import { test, expect, request as pwRequest, type Page, type APIRequestContext } from '@playwright/test';

const username = process.env.PASTA_TEST_USERNAME ?? '';
const password = process.env.PASTA_TEST_PASSWORD ?? '';

const API = 'https://ubaya.fun/hybrid/160424107';
const GAMBAR_VALID = 'https://ubaya.fun/hybrid/miftah/pasta.jpg';
const HARGA_VALID = '46000';

const TAG = `SQT${Date.now()}`;
const uid = (s: string) => `${TAG}${s}`;

const F = {
  nama: 'ion-input[label="Pasta Name"] input',
  harga: 'ion-select[label="Price"]',
  deskripsi: 'ion-textarea[label="Description"] textarea',
  url: 'ion-input[label="URL"] input',
  submit: '#btnsubmit',
};

function makeText(n: number, awal: string): string {
  return (`${awal}-`).padEnd(n, 'x').slice(0, n);
}

async function login(page: Page) {
  await page.goto('/home', { waitUntil: 'domcontentloaded' });
  await page.locator('ion-input[label="Username"] input').fill(username);
  await page.locator('ion-input[label="Password"] input').fill(password);
  page.once('dialog', (d) => d.accept());
  await page.locator('ion-button').filter({ hasText: /^login$/i }).click();
  await expect(page.locator('ion-tab-button', { hasText: 'Home' }).first()).toBeVisible();
}

async function bukaFormTambah(page: Page) {
  await login(page);
  await page.goto('/newpasta', { waitUntil: 'domcontentloaded' });
  await expect(page.locator(F.nama)).toBeVisible();
}

async function pilihHarga(page: Page, nilai: string) {
  await page.locator(F.harga).click();
  await page.getByRole('radio', { name: nilai, exact: true }).click();
  const ok = page.getByRole('button', { name: /^ok$/i });
  await ok.last().waitFor({ state: 'visible', timeout: 3000 }).then(() => ok.last().click()).catch(() => {});
  await expect(page.locator(F.harga)).toHaveJSProperty('value', Number(nilai));
}

type Isian = { nama: string; deskripsi: string; url: string; harga?: string };

async function isiForm(page: Page, d: Isian) {
  await page.locator(F.nama).fill(d.nama);
  await pilihHarga(page, d.harga ?? HARGA_VALID);
  await page.locator(F.deskripsi).fill(d.deskripsi);
  await page.locator(F.url).fill(d.url);
}

async function submit(page: Page): Promise<string | null> {
  const dialogs: string[] = [];
  const server = { teks: null as string | null };
  page.on('dialog', async (d) => { dialogs.push(d.message()); await d.accept(); });
  page.on('request', (r) => {
    if (r.url().includes('new_pasta.php')) test.info().attach('data-terkirim', { body: decodeURIComponent(r.postData() ?? ''), contentType: 'text/plain' });
  });
  page.on('response', async (r) => {
    if (r.url().includes('new_pasta.php')) server.teks = await r.text().catch(() => null);
  });
  await page.locator(F.submit).dispatchEvent('click');
  await expect.poll(() => dialogs.length, { timeout: 15_000 }).toBeGreaterThan(0).catch(() => {});
  await expect.poll(() => server.teks !== null, { timeout: 5_000 }).toBe(true).catch(() => {});
  const okAlert = page.locator('ion-alert button', { hasText: /^ok$/i });
  if (await okAlert.first().isVisible().catch(() => false)) await okAlert.first().click();
  await test.info().attach('semua-dialog', { body: dialogs.join('\n') || '(tidak ada)', contentType: 'text/plain' });
  await test.info().attach('respons-server', { body: server.teks ?? '(tidak ada)', contentType: 'text/plain' });
  let hasil: string | null = dialogs.length ? dialogs[dialogs.length - 1] : null;
  try {
    const data = JSON.parse(server.teks ?? '');
    hasil = data.result === 'success' ? 'success' : (data.message ?? hasil);
  } catch {}
  return hasil;
}

async function ambilDaftar(req: APIRequestContext): Promise<any[]> {
  const res = await req.get(`${API}/pastas.php`);
  return (await res.json()) as any[];
}

function catatPesan(pesan: string | null) {
  if (pesan !== 'success') {
    test.info().annotations.push({ type: 'pesan-server', description: `Pesan server: "${pesan}" (bukan "success")` });
  }
}

async function tungguTersimpan(req: APIRequestContext, cocok: (p: any) => boolean): Promise<any> {
  let ketemu: any;
  await expect.poll(async () => {
    ketemu = (await ambilDaftar(req)).find(cocok);
    return Boolean(ketemu);
  }, { timeout: 8_000 }).toBe(true).catch(() => {});
  return ketemu;
}

async function lihatDiDaftarPasta(page: Page, nama: string) {
  await page.goto('/pasta', { waitUntil: 'domcontentloaded' });
  await expect(page.locator('ion-accordion ion-label', { hasText: nama }).first()).toBeVisible();
}

async function bukti(page: Page, label: string) {
  await test.info().attach(label, { body: await page.screenshot(), contentType: 'image/png' });
}

test.describe.configure({ mode: 'default', timeout: 45_000 });
test.use({ actionTimeout: 8_000, navigationTimeout: 15_000 });

test.beforeEach(() => {
  if (!username || !password) throw new Error('Jalankan uji-create.cmd untuk memberikan akun uji.');
});

test.afterAll(async () => {
  const req = await pwRequest.newContext();
  try {
    const daftar = await ambilDaftar(req);
    for (const p of daftar) {
      if (String(p.name).includes(TAG) || String(p.description).includes(TAG)) {
        await req.post(`${API}/delete_pasta.php`, { form: { id: String(p.id) } });
      }
    }
  } finally {
    await req.dispose();
  }
});

test.describe('Create Pasta', () => {
  test('TC-CRT-01 - Create pasta semua isian valid', async ({ page, request }) => {
    const nama = `Spicy Carbonara ${uid('a1')}`;
    await bukaFormTambah(page);
    await isiForm(page, { nama, deskripsi: 'Pasta pedas dengan saus carbonara', url: GAMBAR_VALID });
    const pesan = await submit(page);
    await bukti(page, 'setelah-submit');
    catatPesan(pesan);

    const tersimpan = await tungguTersimpan(request, (p) => p.name === nama);
    expect(tersimpan, 'menu harus ada di database').toBeTruthy();
    expect(Number(tersimpan.price)).toBe(Number(HARGA_VALID));
    await lihatDiDaftarPasta(page, nama);
    await bukti(page, 'daftar-pasta');
  });

  test('TC-CRT-02 - Create pasta nama kosong ditolak', async ({ page, request }) => {
    const penanda = `CRT02 ${uid('a2')}`;
    await bukaFormTambah(page);
    await isiForm(page, { nama: '', deskripsi: penanda, url: GAMBAR_VALID });
    const pesan = await submit(page);
    await bukti(page, 'setelah-submit-nama-kosong');
    expect(pesan, 'server harus memberi pesan penolakan (bukan "success")').not.toBeNull();
    expect(pesan).not.toBe('success');
    const ada = (await ambilDaftar(request)).some((p) => String(p.description).includes(penanda));
    expect(ada, 'menu tanpa nama tidak boleh tersimpan').toBe(false);
  });

  test('TC-CRT-03 - Create pasta URL gambar kosong ditolak', async ({ page, request }) => {
    const nama = `NoUrl ${uid('a3')}`;
    await bukaFormTambah(page);
    await isiForm(page, { nama, deskripsi: 'Tanpa URL gambar', url: '' });
    const pesan = await submit(page);
    await bukti(page, 'setelah-submit-url-kosong');
    expect(pesan, 'server harus memberi pesan penolakan (bukan "success")').not.toBeNull();
    expect(pesan).not.toBe('success');
    const ada = (await ambilDaftar(request)).some((p) => p.name === nama);
    expect(ada, 'menu tanpa URL gambar tidak boleh tersimpan').toBe(false);
  });

  test('TC-BVA-01 - Nama tepat 50 karakter diterima', async ({ page, request }) => {
    const nama = makeText(50, uid('b1'));
    expect(nama).toHaveLength(50);
    await bukaFormTambah(page);
    await isiForm(page, { nama, deskripsi: 'Batas nama 50', url: GAMBAR_VALID });
    const pesan = await submit(page);
    await bukti(page, 'nama-50-karakter');
    catatPesan(pesan);
    const tersimpan = await tungguTersimpan(request, (p) => p.name === nama);
    expect(tersimpan, 'nama 50 karakter harus tersimpan utuh').toBeTruthy();
    await lihatDiDaftarPasta(page, nama);
  });

  test('TC-BVA-02 - Nama 51 karakter ditolak atau dibatasi', async ({ page, request }) => {
    const nama = makeText(51, uid('b2'));
    expect(nama).toHaveLength(51);
    await bukaFormTambah(page);
    await isiForm(page, { nama, deskripsi: 'Batas nama 51', url: GAMBAR_VALID });
    const pesan = await submit(page);
    await bukti(page, 'nama-51-karakter');
    const daftar = await ambilDaftar(request);
    expect(daftar.some((p) => p.name === nama), 'nama 51 karakter tidak boleh tersimpan utuh').toBe(false);
    const terpotong = daftar.find((p) => String(p.name).includes(uid('b2')));
    if (terpotong) expect(String(terpotong.name).length).toBeLessThanOrEqual(50);
    else expect(pesan).not.toBe('success');
  });

  test('TC-BVA-03 - Deskripsi tepat 500 karakter diterima', async ({ page, request }) => {
    const nama = `Desc500 ${uid('b3')}`;
    const desk = makeText(500, 'D500');
    expect(desk).toHaveLength(500);
    await bukaFormTambah(page);
    await isiForm(page, { nama, deskripsi: desk, url: GAMBAR_VALID });
    const pesan = await submit(page);
    await bukti(page, 'deskripsi-500-karakter');
    catatPesan(pesan);
    const tersimpan = await tungguTersimpan(request, (p) => p.name === nama);
    expect(tersimpan, 'menu deskripsi 500 karakter harus tersimpan').toBeTruthy();
    expect(String(tersimpan.description)).toHaveLength(500);
    await lihatDiDaftarPasta(page, nama);
  });

  test('TC-BVA-04 - Deskripsi 501 karakter ditolak atau dibatasi', async ({ page, request }) => {
    const nama = `Desc501 ${uid('b4')}`;
    const desk = makeText(501, 'D501');
    expect(desk).toHaveLength(501);
    await bukaFormTambah(page);
    await isiForm(page, { nama, deskripsi: desk, url: GAMBAR_VALID });
    const pesan = await submit(page);
    await bukti(page, 'deskripsi-501-karakter');
    const tersimpan = (await ambilDaftar(request)).find((p) => p.name === nama);
    if (tersimpan) expect(String(tersimpan.description).length).toBeLessThanOrEqual(500);
    else expect(pesan).not.toBe('success');
  });

  test('TC-CRT-04 - Harga hanya angka (dropdown), huruf tidak dapat dimasukkan', async ({ page }) => {
    await bukaFormTambah(page);
    await expect(page.locator('ion-input[label="Price"]')).toHaveCount(0);
    await page.locator(F.harga).click();
    const opsi = page.getByRole('radio');
    await expect(opsi.first()).toBeVisible();
    const label = (await opsi.allInnerTexts()).map((t) => t.trim()).filter(Boolean);
    expect(label.length).toBeGreaterThan(0);
    for (const t of label) expect(t, `opsi harga "${t}" harus angka`).toMatch(/^\d+$/);
    await bukti(page, 'opsi-harga');
  });
});