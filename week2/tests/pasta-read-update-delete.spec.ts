import { test, expect, Page, APIRequestContext } from '@playwright/test';

const API = 'https://ubaya.fun/hybrid/160424107';
const MENU_ASLI = ['Salmon Aglio', 'Classic Fettuccine', 'Cheese Lava', 'Creamy Truffle', 'Salmon Mentaiko'];
type Menu = { id: number; name: string };
let dibuat: number[] = [];

test.use({ video: 'on', screenshot: 'on', trace: 'on' });

test.beforeEach(async ({ page }) => {
  // Lewati form login (login diuji terpisah)
  await page.addInitScript(() => {
    localStorage.setItem('app_username', 'user1');
    localStorage.setItem('app_fullname', 'User Uji');
  });
  page.on('dialog', d => d.accept());
});

test.afterEach(async ({ request }) => {
  for (const id of dibuat) await request.post(`${API}/delete_pasta.php`, { form: { id: String(id) } });
  dibuat = [];
});

async function buatMenu(request: APIRequestContext): Promise<Menu> {
  const name = `Uji PW ${Date.now()}`;
  const res = await request.post(API + "/new_pasta.php", {
    form: { name, description: 'Menu uji otomatis', url: 'https://ubaya.fun/hybrid/miftah/pasta.jpg', price: '46000', spicy: 'false' },
  });
  const list = await (await request.get(`${API}/pastas.php`)).json();
  const menu = list.find((p: any) => p.name === name);
  expect(menu, 'menu uji gagal: ' + await res.text()).toBeTruthy();
  dibuat.push(Number(menu.id));
  return { id: Number(menu.id), name };
}

async function bukaDetail(page: Page, nama: string) {
  await page.goto('/pasta');
  await page.locator('app-pasta ion-segment-button[value="grid"]').click();
  await page.locator('app-pasta ion-grid ion-item').filter({ hasText: nama }).click();
  await expect(page.locator('app-pastadetail ion-card-title')).toHaveText(nama);
}

async function bukaEdit(page: Page, nama: string) {
  await bukaDetail(page, nama);
  await Promise.all([page.waitForResponse(/pasta_detail/), page.locator('app-pastadetail ion-button[color="secondary"]').click()]);
  const edit = page.locator('app-editpasta');
  return edit;
}

// ===== READ =====
test('TC-RD-01 daftar menu tampil', async ({ page }) => {
  await page.goto('/pasta');
  for (const nama of MENU_ASLI) {
    await expect.soft(page.locator('app-pasta ion-accordion').filter({ hasText: nama })).toBeVisible();
  }
});

test('TC-RD-02 tampilan grid', async ({ page }) => {
  await page.goto('/pasta');
  await page.locator('app-pasta ion-segment-button[value="grid"]').click();
  await expect(page.locator('app-pasta ion-grid ion-col').first()).toBeVisible();
});

test('TC-RD-03 tampilan accordion buka tutup', async ({ page }) => {
  await page.goto('/pasta');
  const item = page.locator('app-pasta ion-accordion').first();
  const tombol = item.getByRole('button', { name: 'Add to Cart' });
  await item.locator('ion-item[slot="header"]').click();
  await expect(tombol).toBeVisible();
  await item.locator('ion-item[slot="header"]').click();
  await expect(tombol).toBeHidden();
});

test('TC-RD-04 tampilan card', async ({ page }) => {
  await page.goto('/pasta');
  await page.locator('app-pasta ion-segment-button[value="card"]').click();
  await expect(page.locator('app-pasta ion-card').first()).toBeVisible();
});

test('TC-RD-05 klik menu menampilkan Detail dan Add to Cart', async ({ page }) => {
  await page.goto('/pasta');
  await page.locator('app-pasta ion-accordion ion-item[slot="header"]').first().click();
  await expect(page.getByRole('button', { name: 'Add to Cart' }).first()).toBeVisible();
  await expect(page.getByText('Detail', { exact: true })).toBeVisible();
});

test('TC-RD-06 detail menu', async ({ page, request }) => {
  const menu = await buatMenu(request);
  await bukaDetail(page, menu.name);
  const detail = page.locator('app-pastadetail');
  await expect(detail.getByText('Menu uji otomatis')).toBeVisible();
  await expect(detail.getByText('Pasta Recipe Instruction')).toBeVisible();
});

test('TC-RD-07 tambah langkah instruksi', async ({ page, request }) => {
  const menu = await buatMenu(request);
  await bukaDetail(page, menu.name);
  const detail = page.locator('app-pastadetail');
  await detail.getByRole('spinbutton', { name: 'Step No.' }).fill('1');
  await detail.getByRole('textbox', { name: 'Instruction' }).fill('Taburkan keju');
  await detail.getByRole('button', { name: 'Add' }).click();
  await expect(detail.locator('ol li').last()).toContainText('Taburkan keju');
});

// ===== UPDATE =====
test('TC-UPD-01 ubah nama', async ({ page, request }) => {
  const menu = await buatMenu(request);
  const baru = `${menu.name} Edit`;
  const edit = await bukaEdit(page, menu.name);
  await edit.getByRole('textbox', { name: 'Name' }).fill(baru);
  await edit.getByRole('button', { name: 'Update' }).dispatchEvent('click');
  await expect(page).toHaveURL(/\/pasta$/);
  await expect(page.locator('app-pasta ion-grid').getByText(baru)).toBeVisible();
});

test('TC-UPD-02 ubah harga', async ({ page, request }) => {
  const menu = await buatMenu(request);
  const edit = await bukaEdit(page, menu.name);
  await edit.getByRole('textbox', { name: 'Price' }).fill('50000');
  await edit.getByRole('button', { name: 'Update' }).dispatchEvent('click');
  await expect(page).toHaveURL(/\/pasta$/);
  await page.goto(`/pastadetail/${menu.id}`);
  await expect(page.locator('app-pastadetail ion-card-subtitle')).toContainText('50000');
});

test('TC-UPD-03 nama 51 karakter ditolak', async ({ page, request }) => {
  const menu = await buatMenu(request);
  const edit = await bukaEdit(page, menu.name);
  await edit.getByRole('textbox', { name: 'Name' }).fill('A'.repeat(51));
  const respons = page.waitForResponse('**/update_pasta.php', { timeout: 5000 }).catch(() => null);
  await edit.getByRole('button', { name: 'Update' }).dispatchEvent('click');
  await respons;
  const data = await (await request.get(`${API}/pasta_detail.php?id=${menu.id}`)).json();
  expect(data.name).toBe(menu.name);
});

// ===== DELETE =====
test('TC-DEL-01 hapus menu', async ({ page, request }) => {
  const menu = await buatMenu(request);
  await bukaDetail(page, menu.name);
  await page.locator('app-pastadetail ion-button[color="danger"]').click();
  await expect(page).toHaveURL(/\/pasta$/);
  await expect(page.locator('app-pasta ion-grid').getByText(menu.name)).toHaveCount(0);
});

test('TC-DEL-02 batal hapus', async ({ page, request }) => {
  const menu = await buatMenu(request);
  await bukaDetail(page, menu.name);
  await page.locator('app-pastadetail ion-button[color="danger"]').click();
  // Harus muncul konfirmasi berisi tombol Batal
  await page.getByRole('button', { name: 'Batal' }).click({ timeout: 5000 });
  const list = await (await request.get(`${API}/pastas.php`)).json();
  expect(list.some((p: any) => p.name === menu.name)).toBeTruthy();
});
