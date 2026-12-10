# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: pasta-read-update-delete.spec.ts >> TC-DEL-01 hapus menu
- Location: tests\pasta-read-update-delete.spec.ts:139:1

# Error details

```
Error: menu uji gagal dibuat di server

expect(received).toBeTruthy()

Received: undefined
```

# Test source

```ts
  1   | ﻿import { test, expect, Page, APIRequestContext } from '@playwright/test';
  2   | 
  3   | const API = 'https://ubaya.fun/hybrid/160424107';
  4   | const MENU_ASLI = ['Salmon Aglio', 'Classic Fettuccine', 'Cheese Lava', 'Creamy Truffle', 'Salmon Mentaiko'];
  5   | type Menu = { id: number; name: string };
  6   | let dibuat: number[] = [];
  7   | 
  8   | test.use({ video: 'on', screenshot: 'on', trace: 'on' });
  9   | 
  10  | test.beforeEach(async ({ page }) => {
  11  |   // Lewati form login (login diuji terpisah)
  12  |   await page.addInitScript(() => {
  13  |     localStorage.setItem('app_username', 'user1');
  14  |     localStorage.setItem('app_fullname', 'User Uji');
  15  |   });
  16  |   page.on('dialog', d => d.accept());
  17  | });
  18  | 
  19  | test.afterEach(async ({ request }) => {
  20  |   for (const id of dibuat) await request.post(`${API}/delete_pasta.php`, { form: { id: String(id) } });
  21  |   dibuat = [];
  22  | });
  23  | 
  24  | async function buatMenu(request: APIRequestContext): Promise<Menu> {
  25  |   const name = `Uji PW ${Date.now()}`;
  26  |   await request.post(`${API}/new_pasta.php`, {
  27  |     form: { name, description: 'Menu uji otomatis', url: 'https://ubaya.fun/hybrid/miftah/pasta.jpg', price: '45000', spicy: 'false' },
  28  |   });
  29  |   const list = await (await request.get(`${API}/pastas.php`)).json();
  30  |   const menu = list.find((p: any) => p.name === name);
> 31  |   expect(menu, 'menu uji gagal dibuat di server').toBeTruthy();
      |                                                   ^ Error: menu uji gagal dibuat di server
  32  |   dibuat.push(Number(menu.id));
  33  |   return { id: Number(menu.id), name };
  34  | }
  35  | 
  36  | async function bukaDetail(page: Page, nama: string) {
  37  |   await page.goto('/pasta');
  38  |   await page.locator('app-pasta ion-segment-button[value="grid"]').click();
  39  |   await page.locator('app-pasta ion-grid ion-item').filter({ hasText: nama }).click();
  40  |   await expect(page.locator('app-pastadetail ion-card-title')).toHaveText(nama);
  41  | }
  42  | 
  43  | async function bukaEdit(page: Page, nama: string) {
  44  |   await bukaDetail(page, nama);
  45  |   await page.locator('app-pastadetail ion-button[color="secondary"]').click();
  46  |   const edit = page.locator('app-editpasta');
  47  |   await expect(edit.getByRole('textbox', { name: 'Name' })).toHaveValue(nama);
  48  |   return edit;
  49  | }
  50  | 
  51  | // ===== READ =====
  52  | test('TC-RD-01 daftar menu tampil', async ({ page }) => {
  53  |   await page.goto('/pasta');
  54  |   for (const nama of MENU_ASLI) {
  55  |     await expect.soft(page.locator('app-pasta ion-accordion').filter({ hasText: nama })).toBeVisible();
  56  |   }
  57  | });
  58  | 
  59  | test('TC-RD-02 tampilan grid', async ({ page }) => {
  60  |   await page.goto('/pasta');
  61  |   await page.locator('app-pasta ion-segment-button[value="grid"]').click();
  62  |   await expect(page.locator('app-pasta ion-grid ion-col').first()).toBeVisible();
  63  | });
  64  | 
  65  | test('TC-RD-03 tampilan accordion buka tutup', async ({ page }) => {
  66  |   await page.goto('/pasta');
  67  |   const item = page.locator('app-pasta ion-accordion').first();
  68  |   const tombol = item.getByRole('button', { name: 'Add to Cart' });
  69  |   await item.locator('ion-item[slot="header"]').click();
  70  |   await expect(tombol).toBeVisible();
  71  |   await item.locator('ion-item[slot="header"]').click();
  72  |   await expect(tombol).toBeHidden();
  73  | });
  74  | 
  75  | test('TC-RD-04 tampilan card', async ({ page }) => {
  76  |   await page.goto('/pasta');
  77  |   await page.locator('app-pasta ion-segment-button[value="card"]').click();
  78  |   await expect(page.locator('app-pasta ion-card').first()).toBeVisible();
  79  | });
  80  | 
  81  | test('TC-RD-05 klik menu menampilkan Detail dan Add to Cart', async ({ page }) => {
  82  |   await page.goto('/pasta');
  83  |   await page.locator('app-pasta ion-accordion ion-item[slot="header"]').first().click();
  84  |   await expect(page.getByRole('button', { name: 'Add to Cart' }).first()).toBeVisible();
  85  |   await expect(page.getByText('Detail', { exact: true })).toBeVisible();
  86  | });
  87  | 
  88  | test('TC-RD-06 detail menu', async ({ page, request }) => {
  89  |   const menu = await buatMenu(request);
  90  |   await bukaDetail(page, menu.name);
  91  |   const detail = page.locator('app-pastadetail');
  92  |   await expect(detail.getByText('Menu uji otomatis')).toBeVisible();
  93  |   await expect(detail.getByText('Pasta Recipe Instruction')).toBeVisible();
  94  | });
  95  | 
  96  | test('TC-RD-07 tambah langkah instruksi', async ({ page, request }) => {
  97  |   const menu = await buatMenu(request);
  98  |   await bukaDetail(page, menu.name);
  99  |   const detail = page.locator('app-pastadetail');
  100 |   await detail.getByRole('spinbutton', { name: 'Step No.' }).fill('1');
  101 |   await detail.getByRole('textbox', { name: 'Instruction' }).fill('Taburkan keju');
  102 |   await detail.getByRole('button', { name: 'Add' }).click();
  103 |   await expect(detail.locator('ol li').last()).toContainText('Taburkan keju');
  104 | });
  105 | 
  106 | // ===== UPDATE =====
  107 | test('TC-UPD-01 ubah nama', async ({ page, request }) => {
  108 |   const menu = await buatMenu(request);
  109 |   const baru = `${menu.name} Edit`;
  110 |   const edit = await bukaEdit(page, menu.name);
  111 |   await edit.getByRole('textbox', { name: 'Name' }).fill(baru);
  112 |   await edit.getByRole('button', { name: 'Update' }).click();
  113 |   await expect(page).toHaveURL(/\/pasta$/);
  114 |   await expect(page.locator('app-pasta ion-grid').getByText(baru)).toBeVisible();
  115 | });
  116 | 
  117 | test('TC-UPD-02 ubah harga', async ({ page, request }) => {
  118 |   const menu = await buatMenu(request);
  119 |   const edit = await bukaEdit(page, menu.name);
  120 |   await edit.getByRole('textbox', { name: 'Price' }).fill('50000');
  121 |   await edit.getByRole('button', { name: 'Update' }).click();
  122 |   await expect(page).toHaveURL(/\/pasta$/);
  123 |   await page.goto(`/pastadetail/${menu.id}`);
  124 |   await expect(page.locator('app-pastadetail ion-card-subtitle')).toContainText('50000');
  125 | });
  126 | 
  127 | test('TC-UPD-03 nama 51 karakter ditolak', async ({ page, request }) => {
  128 |   const menu = await buatMenu(request);
  129 |   const edit = await bukaEdit(page, menu.name);
  130 |   await edit.getByRole('textbox', { name: 'Name' }).fill('A'.repeat(51));
  131 |   const respons = page.waitForResponse('**/update_pasta.php', { timeout: 5000 }).catch(() => null);
```