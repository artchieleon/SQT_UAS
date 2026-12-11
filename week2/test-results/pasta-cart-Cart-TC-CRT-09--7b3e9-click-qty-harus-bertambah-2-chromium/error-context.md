# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: pasta-cart.spec.ts >> Cart >> TC-CRT-09 klik + dua kali cepat (double click): qty harus bertambah 2
- Location: tests\pasta-cart.spec.ts:196:3

# Error details

```
Error: expect(locator).toHaveText(expected) failed

Locator: locator('app-cart ion-row').filter({ has: locator('ion-button') }).filter({ hasText: 'SHRIMP SCAMPI' }).locator('ion-col').nth(2)
Expected pattern: /^-?\s*3\s*\+?$/
Received string:  "- 2 +"
Timeout: 5000ms

Call log:
  - Expect "toHaveText" locator('app-cart ion-row').filter({ has: locator('ion-button') }).filter({ hasText: 'SHRIMP SCAMPI' }).locator('ion-col').nth(2) with timeout 5000ms
  - waiting for locator('app-cart ion-row').filter({ has: locator('ion-button') }).filter({ hasText: 'SHRIMP SCAMPI' }).locator('ion-col').nth(2)
    14 × locator resolved to <ion-col class="md hydrated">…</ion-col>
       - unexpected value "- 2 +"

```

```yaml
- button "-"
- text: "2"
- button "+"
```

# Test source

```ts
  1   | import { test, expect, Page, Locator } from '@playwright/test';
  2   | 
  3   | test.describe.configure({ timeout: 120_000 });
  4   | 
  5   | type CartItem = { id: number; name: string; price: number; num: number };
  6   | 
  7   | const PIXEL = 'data:image/gif;base64,R0lGODlhAQABAAAAACw='; // gambar 1x1, biar tidak load dari internet
  8   | const PASTAS = [
  9   |   { id: 1, name: 'SHRIMP SCAMPI', url: PIXEL, description: 'Pasta udang', price: 42000, spicy: false },
  10  |   { id: 2, name: 'CHICKEN SPINOCCOLI', url: PIXEL, description: 'Pasta ayam', price: 35000, spicy: false },
  11  |   { id: 3, name: 'RATTLESNAKE PASTA', url: PIXEL, description: 'Pasta pedas', price: 36000, spicy: true },
  12  | ];
  13  | const ITEM = {
  14  |   shrimp: { id: 1, name: 'SHRIMP SCAMPI', price: 42000 },
  15  |   chicken: { id: 2, name: 'CHICKEN SPINOCCOLI', price: 35000 },
  16  |   rattle: { id: 3, name: 'RATTLESNAKE PASTA', price: 36000 },
  17  | };
  18  | 
  19  | async function loginAs(page: Page) {
  20  |   await page.addInitScript(() => {
  21  |     localStorage.setItem('app_username', 'tester');
  22  |     localStorage.setItem('app_fullname', 'Tester');
  23  |   });
  24  | }
  25  | 
  26  | async function mockPastaApi(page: Page) {
  27  |   await page.route('**/pastas.php', (route) => route.fulfill({ json: PASTAS }));
  28  | }
  29  | 
  30  | async function gotoCart(page: Page) {
  31  |   await page.goto('/cart');
  32  |   await expect(page.locator('app-cart ion-grid')).toBeVisible();
  33  | }
  34  | 
  35  | async function seedCart(page: Page, items: CartItem[]) {
  36  |   await gotoCart(page);
  37  |   await expect
  38  |     .poll(() =>
  39  |       page.evaluate(async () => (await indexedDB.databases()).some((d) => d.name === 'MyDatabase')),
  40  |     )
  41  |     .toBe(true);
  42  |   await page.evaluate(async (data) => {
  43  |     const db: IDBDatabase = await new Promise((resolve, reject) => {
  44  |       const req = indexedDB.open('MyDatabase');
  45  |       req.onsuccess = () => resolve(req.result);
  46  |       req.onerror = () => reject(req.error);
  47  |     });
  48  |     await new Promise<void>((resolve, reject) => {
  49  |       const tx = db.transaction('myStore', 'readwrite');
  50  |       data.forEach((i) => tx.objectStore('myStore').put(i));
  51  |       tx.oncomplete = () => {
  52  |         db.close();
  53  |         resolve();
  54  |       };
  55  |       tx.onerror = () => reject(tx.error);
  56  |     });
  57  |   }, items);
  58  |   await page.reload();
  59  |   await expect(page.locator('app-cart ion-grid')).toBeVisible();
  60  | }
  61  | 
  62  | const itemRows = (page: Page) => page.locator('app-cart ion-row').filter({ has: page.locator('ion-button') });
  63  | const rowOf = (page: Page, name: string) => itemRows(page).filter({ hasText: name });
  64  | const plusBtn = (row: Locator) => row.getByRole('button', { name: '+', exact: true });
  65  | const minusBtn = (row: Locator) => row.getByRole('button', { name: '-', exact: true });
  66  | const grandTotal = (page: Page) => page.locator('app-cart ion-row').last().locator('ion-col').last();
  67  | 
  68  | const totalOf = (row: Locator) => row.locator('ion-col').last();
  69  | const expectNum = (row: Locator, qty: number) =>
> 70  |   expect(row.locator('ion-col').nth(2)).toHaveText(new RegExp(`^-?\\s*${qty}\\s*\\+?$`));
      |                                         ^ Error: expect(locator).toHaveText(expected) failed
  71  | 
  72  | async function gotoPasta(page: Page) {
  73  |   await page.goto('/pasta');
  74  |   await expect(page.locator('ion-accordion')).toHaveCount(PASTAS.length);
  75  | }
  76  | 
  77  | async function addToCart(page: Page, pastaName: string): Promise<string> {
  78  |   const accordion = page.locator('ion-accordion').filter({ hasText: pastaName });
  79  |   if (!(await accordion.evaluate((el) => el.classList.contains('accordion-expanded')))) {
  80  |     await accordion.locator('ion-item[slot="header"]').click();
  81  |   }
  82  |   const [dialog] = await Promise.all([
  83  |     page.waitForEvent('dialog'),
  84  |     accordion.getByRole('button', { name: 'Add to Cart' }).click(),
  85  |   ]);
  86  |   const message = dialog.message();
  87  |   await dialog.accept();
  88  |   return message;
  89  | }
  90  | 
  91  | test.describe('Cart', () => {
  92  |   test.beforeEach(async ({ page }) => {
  93  |     await mockPastaApi(page);
  94  |     await loginAs(page);
  95  |   });
  96  | 
  97  |   test('TC-CRT-01 cart kosong: header kolom tampil, tidak ada item, Grand Total 0', async ({ page }) => {
  98  |     await gotoCart(page);
  99  | 
  100 |     const header = page.locator('app-cart ion-row').first();
  101 |     for (const col of ['Name', 'Price', 'Num', 'Total']) {
  102 |       await expect(header).toContainText(col);
  103 |     }
  104 |     await expect(itemRows(page)).toHaveCount(0);
  105 |     await expect(grandTotal(page)).toHaveText('0');
  106 |   });
  107 | 
  108 |   test('TC-CRT-02 add item baru dari halaman Pasta: alert sukses dan item masuk cart dengan qty 1', async ({ page }) => {
  109 |     await gotoPasta(page);
  110 |     const message = await addToCart(page, ITEM.shrimp.name);
  111 |     expect(message).toBe('Item added successfully.');
  112 | 
  113 |     await gotoCart(page);
  114 |     const row = rowOf(page, ITEM.shrimp.name);
  115 |     await expect(itemRows(page)).toHaveCount(1);
  116 |     await expectNum(row, 1);
  117 |     await expect(totalOf(row)).toHaveText('42000');
  118 |     await expect(grandTotal(page)).toHaveText('42000');
  119 |   });
  120 | 
  121 |   test('TC-CRT-03 add item yang sama dua kali: tidak duplikat, qty jadi 2', async ({ page }) => {
  122 |     await gotoPasta(page);
  123 |     await addToCart(page, ITEM.shrimp.name);
  124 |     await addToCart(page, ITEM.shrimp.name);
  125 | 
  126 |     await gotoCart(page);
  127 |     const row = rowOf(page, ITEM.shrimp.name);
  128 |     await expect(itemRows(page)).toHaveCount(1);
  129 |     await expectNum(row, 2);
  130 |     await expect(totalOf(row)).toHaveText('84000');
  131 |   });
  132 | 
  133 |   test('TC-CRT-04 tombol +: qty bertambah 1, total baris dan Grand Total ikut berubah', async ({ page }) => {
  134 |     await seedCart(page, [{ ...ITEM.shrimp, num: 1 }]);
  135 |     const row = rowOf(page, ITEM.shrimp.name);
  136 | 
  137 |     await plusBtn(row).click();
  138 | 
  139 |     await expectNum(row, 2);
  140 |     await expect(totalOf(row)).toHaveText('84000');
  141 |     await expect(grandTotal(page)).toHaveText('84000');
  142 |   });
  143 | 
  144 |   test('TC-CRT-05 tombol - saat qty > 1: qty turun 1 dan item tetap ada', async ({ page }) => {
  145 |     await seedCart(page, [{ ...ITEM.shrimp, num: 3 }]);
  146 |     const row = rowOf(page, ITEM.shrimp.name);
  147 | 
  148 |     await minusBtn(row).click();
  149 | 
  150 |     await expect(itemRows(page)).toHaveCount(1);
  151 |     await expectNum(row, 2);
  152 |     await expect(totalOf(row)).toHaveText('84000');
  153 |   });
  154 | 
  155 |   test('TC-CRT-06 tombol - saat qty = 1: item dihapus, item lain tidak berubah', async ({ page }) => {
  156 |     await seedCart(page, [
  157 |       { ...ITEM.shrimp, num: 1 },
  158 |       { ...ITEM.chicken, num: 2 },
  159 |     ]);
  160 | 
  161 |     await minusBtn(rowOf(page, ITEM.shrimp.name)).click();
  162 | 
  163 |     await expect(rowOf(page, ITEM.shrimp.name)).toHaveCount(0);
  164 |     await expect(itemRows(page)).toHaveCount(1);
  165 |     await expectNum(rowOf(page, ITEM.chicken.name), 2);
  166 |   });
  167 | 
  168 |   test('TC-CRT-07 Grand Total = jumlah (harga x qty) semua item dan update setelah + / -', async ({ page }) => {
  169 |     await seedCart(page, [
  170 |       { ...ITEM.shrimp, num: 2 },
```