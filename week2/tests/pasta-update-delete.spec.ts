import { test, expect, type APIRequestContext, type Page } from '@playwright/test';

const API = 'https://ubaya.fun/hybrid/160424107';
const GAMBAR = 'https://ubaya.fun/hybrid/miftah/pasta.jpg';

type MenuUji = { id: number; name: string };

let menuDibuat: number[] = [];

test.beforeEach(async ({ page }) => {
  await page.addInitScript(() => {
    localStorage.setItem('app_username', 'user1');
    localStorage.setItem('app_fullname', 'User Uji');
  });
});

test.afterEach(async ({ request }) => {
  for (const id of menuDibuat) {
    await request.post(`${API}/delete_pasta.php`, { form: { id: String(id) } });
  }
  menuDibuat = [];
});

async function buatMenuUji(request: APIRequestContext, awalan = 'Spicy Carbonara'): Promise<MenuUji> {
  const name = `${awalan} ${Date.now()}${Math.floor(Math.random() * 1000)}`;
  const kirim = await request.post(`${API}/new_pasta.php`, {
    form: {
      name,
      description: 'Menu uji otomatis Playwright',
      url: GAMBAR,
      price: '45000',
      spicy: 'false',
    },
  });
  expect(kirim.ok(), 'new_pasta.php harus bisa dihubungi').toBeTruthy();

  const daftar = await ambilDaftar(request);
  const menu = daftar.find((p) => p.name === name);
  expect(menu, `menu uji "${name}" harus ada di server`).toBeTruthy();
  menuDibuat.push(Number(menu.id));
  return { id: Number(menu.id), name };
}

async function ambilDaftar(request: APIRequestContext): Promise<any[]> {
  const res = await request.get(`${API}/pastas.php`);
  expect(res.ok()).toBeTruthy();
  return res.json();
}

async function ambilDetail(request: APIRequestContext, id: number): Promise<any> {
  const res = await request.get(`${API}/pasta_detail.php?id=${id}`);
  expect(res.ok()).toBeTruthy();
  return res.json();
}

function catatDialog(page: Page): string[] {
  const pesan: string[] = [];
  page.on('dialog', async (d) => {
    pesan.push(d.message());
    await d.accept();
  });
  return pesan;
}

async function bukaDetail(page: Page, nama: string) {
  await page.goto('/pasta');
  await page.locator('app-pasta ion-segment-button[value="grid"]').click();
  await page.locator('app-pasta ion-grid ion-item').filter({ hasText: nama }).click();
  await expect(page.locator('app-pastadetail ion-card-title')).toHaveText(nama);
}

async function bukaEdit(page: Page, nama: string) {
  await bukaDetail(page, nama);
  await page.locator('app-pastadetail ion-button[color="secondary"]').click();
  const kolomNama = page.locator('app-editpasta ion-input[label="Name"] input');
  await expect(kolomNama).toHaveValue(nama);
}

const kolomNama = (page: Page) => page.locator('app-editpasta ion-input[label="Name"] input');
const kolomHarga = (page: Page) => page.locator('app-editpasta ion-input[label="Price"] input');
const tombolUpdate = (page: Page) =>
  page.locator('app-editpasta ion-button').filter({ hasText: /^\s*Update\s*$/ });
const tombolHapus = (page: Page) => page.locator('app-pastadetail ion-button[color="danger"]');
const daftarGrid = (page: Page) => page.locator('app-pasta ion-grid');

test.describe('Update pasta', () => {
  test('TC-UPD-01 Update pasta ubah nama', async ({ page, request }) => {
    const menu = await buatMenuUji(request);
    const namaBaru = `Salmon Aglio Edit ${menu.id}`;
    const dialog = catatDialog(page);

    await bukaEdit(page, menu.name);
    await kolomNama(page).fill(namaBaru);
    await tombolUpdate(page).click();

    await expect(page).toHaveURL(/\/pasta$/);
    expect(dialog).toContain('success');
    await page.locator('app-pasta ion-segment-button[value="grid"]').click();
    await expect(daftarGrid(page).getByText(namaBaru, { exact: true })).toBeVisible();
    await expect(daftarGrid(page).getByText(menu.name, { exact: true })).toHaveCount(0);

    expect((await ambilDetail(request, menu.id)).name).toBe(namaBaru);
  });

  test('TC-UPD-02 Update pasta ubah harga', async ({ page, request }) => {
    const menu = await buatMenuUji(request);
    const dialog = catatDialog(page);

    await bukaEdit(page, menu.name);
    await kolomHarga(page).fill('50000');
    await tombolUpdate(page).click();

    await expect(page).toHaveURL(/\/pasta$/);
    expect(dialog).toContain('success');

    const item = page.locator('app-pasta ion-accordion').filter({ hasText: menu.name });
    await item.locator('ion-item[slot="header"]').click();
    await expect(item.getByText('Rp 50000')).toBeVisible();

    await page.goto(`/pastadetail/${menu.id}`);
    await expect(page.locator('app-pastadetail ion-card-subtitle')).toContainText('50000');
    expect(Number((await ambilDetail(request, menu.id)).price)).toBe(50000);
  });

  test('TC-UPD-03 Update pasta nama 51 karakter (BVA)', async ({ page, request }) => {
    const menu = await buatMenuUji(request);
    const nama51 = 'A'.repeat(51);
    const dialog = catatDialog(page);

    await bukaEdit(page, menu.name);
    await kolomNama(page).fill(nama51);
    await expect(kolomNama(page)).toHaveValue(nama51);
    await tombolUpdate(page).click();
    await page.waitForTimeout(2000);

    const detail = await ambilDetail(request, menu.id);
    expect(detail.name, 'nama 51 karakter tidak boleh tersimpan').not.toBe(nama51);
    expect(detail.name).toBe(menu.name);
    expect(dialog, 'seharusnya ada pesan penolakan, bukan "success"').not.toContain('success');
    await expect(page).not.toHaveURL(/\/pasta$/);
  });
});

test.describe('Delete pasta', () => {
  test('TC-DEL-01 Delete pasta hapus menu', async ({ page, request }) => {
    const menu = await buatMenuUji(request);
    catatDialog(page);

    await bukaDetail(page, menu.name);
    await tombolHapus(page).click();

    const konfirmasi = page
      .locator('ion-alert button')
      .filter({ hasText: /^(Hapus|Ya|OK|Konfirmasi|Delete)$/i });
    if (await konfirmasi.first().isVisible({ timeout: 1500 }).catch(() => false)) {
      await konfirmasi.first().click();
    }

    await expect(page).toHaveURL(/\/pasta$/);
    await page.locator('app-pasta ion-segment-button[value="grid"]').click();
    await expect(daftarGrid(page).getByText(menu.name, { exact: true })).toHaveCount(0);

    const daftar = await ambilDaftar(request);
    expect(daftar.some((p) => p.name === menu.name)).toBe(false);
  });

  test('TC-DEL-02 Delete pasta batal hapus', async ({ page, request }) => {
    const menu = await buatMenuUji(request);
    page.on('dialog', (d) => d.dismiss());

    await bukaDetail(page, menu.name);
    await tombolHapus(page).click();

    const batal = page.locator('ion-alert button').filter({ hasText: /^(Batal|Cancel|Tidak)$/i });
    if (await batal.first().isVisible({ timeout: 1500 }).catch(() => false)) {
      await batal.first().click();
    } else {
      test.info().annotations.push({
        type: 'catatan',
        description: 'Tidak ada dialog konfirmasi hapus: tombol Batal tidak tersedia di aplikasi.',
      });
    }
    await page.waitForTimeout(1500);

    const daftar = await ambilDaftar(request);
    expect(daftar.some((p) => p.name === menu.name), 'menu harus tetap ada setelah Batal').toBe(true);

    await page.goto('/pasta');
    await page.locator('app-pasta ion-segment-button[value="grid"]').click();
    await expect(daftarGrid(page).getByText(menu.name, { exact: true })).toBeVisible();
  });
});
