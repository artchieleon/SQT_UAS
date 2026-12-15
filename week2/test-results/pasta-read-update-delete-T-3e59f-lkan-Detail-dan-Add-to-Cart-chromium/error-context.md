# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: pasta-read-update-delete.spec.ts >> TC-RD-05 klik menu menampilkan Detail dan Add to Cart
- Location: tests\pasta-read-update-delete.spec.ts:80:1

# Error details

```
Error: expect(locator).toBeVisible() failed

Locator: getByText('Detail', { exact: true })
Expected: visible
Timeout: 5000ms
Error: element(s) not found

Call log:
  - Expect "toBeVisible" getByText('Detail', { exact: true }) with timeout 5000ms
  - waiting for getByText('Detail', { exact: true })

```

```yaml
- banner:
  - button "menu"
  - text: Pasta
  - tablist:
    - tab "Accordion" [selected]
    - tab "Card"
    - tab "Grid"
  - textbox "Cari pasta :":
    - /placeholder: ""
- main:
  - button "SALMON AGLIO OLIO" [expanded]
  - region "SALMON AGLIO OLIO":
    - list:
      - listitem:
        - img
        - paragraph: Pasta Spaghetti, Cabai, Paprika Hijau, Bawang Putih dengan Salmon Panggang
        - heading "Rp 52000" [level=3]
      - listitem:
        - button "Add to Cart"
  - button "CLASSIC FETTUCCINE"
  - button "CHEESE LAVA"
  - button "CREAMY TRUFFLE"
  - button "SALMON MENTAIKO"
  - button "Pasta Tes"
- tablist:
  - tab "Home":
    - img:
      - img
    - text: Home
  - tab "List":
    - img:
      - img
    - text: List
  - tab "Setting":
    - img:
      - img
    - text: Setting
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
  26  |   const res = await request.post(API + "/new_pasta.php", {
  27  |     form: { name, description: 'Menu uji otomatis', url: 'https://ubaya.fun/hybrid/miftah/pasta.jpg', price: '46000', spicy: 'false' },
  28  |   });
  29  |   const list = await (await request.get(`${API}/pastas.php`)).json();
  30  |   const menu = list.find((p: any) => p.name === name);
  31  |   expect(menu, 'menu uji gagal: ' + await res.text()).toBeTruthy();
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
  45  |   await Promise.all([page.waitForResponse(/pasta_detail/), page.locator('app-pastadetail ion-button[color="secondary"]').click()]);
  46  |   const edit = page.locator('app-editpasta');
  47  |   return edit;
  48  | }
  49  | 
  50  | // ===== READ =====
  51  | test('TC-RD-01 daftar menu tampil', async ({ page }) => {
  52  |   await page.goto('/pasta');
  53  |   for (const nama of MENU_ASLI) {
  54  |     await expect.soft(page.locator('app-pasta ion-accordion').filter({ hasText: nama })).toBeVisible();
  55  |   }
  56  | });
  57  | 
  58  | test('TC-RD-02 tampilan grid', async ({ page }) => {
  59  |   await page.goto('/pasta');
  60  |   await page.locator('app-pasta ion-segment-button[value="grid"]').click();
  61  |   await expect(page.locator('app-pasta ion-grid ion-col').first()).toBeVisible();
  62  | });
  63  | 
  64  | test('TC-RD-03 tampilan accordion buka tutup', async ({ page }) => {
  65  |   await page.goto('/pasta');
  66  |   const item = page.locator('app-pasta ion-accordion').first();
  67  |   const tombol = item.getByRole('button', { name: 'Add to Cart' });
  68  |   await item.locator('ion-item[slot="header"]').click();
  69  |   await expect(tombol).toBeVisible();
  70  |   await item.locator('ion-item[slot="header"]').click();
  71  |   await expect(tombol).toBeHidden();
  72  | });
  73  | 
  74  | test('TC-RD-04 tampilan card', async ({ page }) => {
  75  |   await page.goto('/pasta');
  76  |   await page.locator('app-pasta ion-segment-button[value="card"]').click();
  77  |   await expect(page.locator('app-pasta ion-card').first()).toBeVisible();
  78  | });
  79  | 
  80  | test('TC-RD-05 klik menu menampilkan Detail dan Add to Cart', async ({ page }) => {
  81  |   await page.goto('/pasta');
  82  |   await page.locator('app-pasta ion-accordion ion-item[slot="header"]').first().click();
  83  |   await expect(page.getByRole('button', { name: 'Add to Cart' }).first()).toBeVisible();
> 84  |   await expect(page.getByText('Detail', { exact: true })).toBeVisible();
      |                                                           ^ Error: expect(locator).toBeVisible() failed
  85  | });
  86  | 
  87  | test('TC-RD-06 detail menu', async ({ page, request }) => {
  88  |   const menu = await buatMenu(request);
  89  |   await bukaDetail(page, menu.name);
  90  |   const detail = page.locator('app-pastadetail');
  91  |   await expect(detail.getByText('Menu uji otomatis')).toBeVisible();
  92  |   await expect(detail.getByText('Pasta Recipe Instruction')).toBeVisible();
  93  | });
  94  | 
  95  | test('TC-RD-07 tambah langkah instruksi', async ({ page, request }) => {
  96  |   const menu = await buatMenu(request);
  97  |   await bukaDetail(page, menu.name);
  98  |   const detail = page.locator('app-pastadetail');
  99  |   await detail.getByRole('spinbutton', { name: 'Step No.' }).fill('1');
  100 |   await detail.getByRole('textbox', { name: 'Instruction' }).fill('Taburkan keju');
  101 |   await detail.getByRole('button', { name: 'Add' }).click();
  102 |   await expect(detail.locator('ol li').last()).toContainText('Taburkan keju');
  103 | });
  104 | 
  105 | // ===== UPDATE =====
  106 | test('TC-UPD-01 ubah nama', async ({ page, request }) => {
  107 |   const menu = await buatMenu(request);
  108 |   const baru = `${menu.name} Edit`;
  109 |   const edit = await bukaEdit(page, menu.name);
  110 |   await edit.getByRole('textbox', { name: 'Name' }).fill(baru);
  111 |   await edit.getByRole('button', { name: 'Update' }).dispatchEvent('click');
  112 |   await expect(page).toHaveURL(/\/pasta$/);
  113 |   await expect(page.locator('app-pasta ion-grid').getByText(baru)).toBeVisible();
  114 | });
  115 | 
  116 | test('TC-UPD-02 ubah harga', async ({ page, request }) => {
  117 |   const menu = await buatMenu(request);
  118 |   const edit = await bukaEdit(page, menu.name);
  119 |   await edit.getByRole('textbox', { name: 'Price' }).fill('50000');
  120 |   await edit.getByRole('button', { name: 'Update' }).dispatchEvent('click');
  121 |   await expect(page).toHaveURL(/\/pasta$/);
  122 |   await page.goto(`/pastadetail/${menu.id}`);
  123 |   await expect(page.locator('app-pastadetail ion-card-subtitle')).toContainText('50000');
  124 | });
  125 | 
  126 | test('TC-UPD-03 nama 51 karakter ditolak', async ({ page, request }) => {
  127 |   const menu = await buatMenu(request);
  128 |   const edit = await bukaEdit(page, menu.name);
  129 |   await edit.getByRole('textbox', { name: 'Name' }).fill('A'.repeat(51));
  130 |   const respons = page.waitForResponse('**/update_pasta.php', { timeout: 5000 }).catch(() => null);
  131 |   await edit.getByRole('button', { name: 'Update' }).dispatchEvent('click');
  132 |   await respons;
  133 |   const data = await (await request.get(`${API}/pasta_detail.php?id=${menu.id}`)).json();
  134 |   expect(data.name).toBe(menu.name);
  135 | });
  136 | 
  137 | // ===== DELETE =====
  138 | test('TC-DEL-01 hapus menu', async ({ page, request }) => {
  139 |   const menu = await buatMenu(request);
  140 |   await bukaDetail(page, menu.name);
  141 |   await page.locator('app-pastadetail ion-button[color="danger"]').click();
  142 |   await expect(page).toHaveURL(/\/pasta$/);
  143 |   await expect(page.locator('app-pasta ion-grid').getByText(menu.name)).toHaveCount(0);
  144 | });
  145 | 
  146 | test('TC-DEL-02 batal hapus', async ({ page, request }) => {
  147 |   const menu = await buatMenu(request);
  148 |   await bukaDetail(page, menu.name);
  149 |   await page.locator('app-pastadetail ion-button[color="danger"]').click();
  150 |   // Harus muncul konfirmasi berisi tombol Batal
  151 |   await page.getByRole('button', { name: 'Batal' }).click({ timeout: 5000 });
  152 |   const list = await (await request.get(`${API}/pastas.php`)).json();
  153 |   expect(list.some((p: any) => p.name === menu.name)).toBeTruthy();
  154 | });
  155 | 
```