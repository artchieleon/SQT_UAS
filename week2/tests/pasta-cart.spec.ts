import { test, expect, Page, Locator } from '@playwright/test';

test.describe.configure({ timeout: 120_000 });

type CartItem = { id: number; name: string; price: number; num: number };

const PIXEL = 'data:image/gif;base64,R0lGODlhAQABAAAAACw='; // gambar 1x1, biar tidak load dari internet
const PASTAS = [
  { id: 1, name: 'SHRIMP SCAMPI', url: PIXEL, description: 'Pasta udang', price: 42000, spicy: false },
  { id: 2, name: 'CHICKEN SPINOCCOLI', url: PIXEL, description: 'Pasta ayam', price: 35000, spicy: false },
  { id: 3, name: 'RATTLESNAKE PASTA', url: PIXEL, description: 'Pasta pedas', price: 36000, spicy: true },
];
const ITEM = {
  shrimp: { id: 1, name: 'SHRIMP SCAMPI', price: 42000 },
  chicken: { id: 2, name: 'CHICKEN SPINOCCOLI', price: 35000 },
  rattle: { id: 3, name: 'RATTLESNAKE PASTA', price: 36000 },
};

async function loginAs(page: Page) {
  await page.addInitScript(() => {
    localStorage.setItem('app_username', 'tester');
    localStorage.setItem('app_fullname', 'Tester');
  });
}

async function mockPastaApi(page: Page) {
  await page.route('**/pastas.php', (route) => route.fulfill({ json: PASTAS }));
}

async function gotoCart(page: Page) {
  await page.goto('/cart');
  await expect(page.locator('app-cart ion-grid')).toBeVisible();
}

async function seedCart(page: Page, items: CartItem[]) {
  await gotoCart(page);
  await expect
    .poll(() =>
      page.evaluate(async () => (await indexedDB.databases()).some((d) => d.name === 'MyDatabase')),
    )
    .toBe(true);
  await page.evaluate(async (data) => {
    const db: IDBDatabase = await new Promise((resolve, reject) => {
      const req = indexedDB.open('MyDatabase');
      req.onsuccess = () => resolve(req.result);
      req.onerror = () => reject(req.error);
    });
    await new Promise<void>((resolve, reject) => {
      const tx = db.transaction('myStore', 'readwrite');
      data.forEach((i) => tx.objectStore('myStore').put(i));
      tx.oncomplete = () => {
        db.close();
        resolve();
      };
      tx.onerror = () => reject(tx.error);
    });
  }, items);
  await page.reload();
  await expect(page.locator('app-cart ion-grid')).toBeVisible();
}

const itemRows = (page: Page) => page.locator('app-cart ion-row').filter({ has: page.locator('ion-button') });
const rowOf = (page: Page, name: string) => itemRows(page).filter({ hasText: name });
const plusBtn = (row: Locator) => row.getByRole('button', { name: '+', exact: true });
const minusBtn = (row: Locator) => row.getByRole('button', { name: '-', exact: true });
const grandTotal = (page: Page) => page.locator('app-cart ion-row').last().locator('ion-col').last();

const totalOf = (row: Locator) => row.locator('ion-col').last();
const expectNum = (row: Locator, qty: number) =>
  expect(row.locator('ion-col').nth(2)).toHaveText(new RegExp(`^-?\\s*${qty}\\s*\\+?$`));

async function gotoPasta(page: Page) {
  await page.goto('/pasta');
  await expect(page.locator('ion-accordion')).toHaveCount(PASTAS.length);
}

async function addToCart(page: Page, pastaName: string): Promise<string> {
  const accordion = page.locator('ion-accordion').filter({ hasText: pastaName });
  if (!(await accordion.evaluate((el) => el.classList.contains('accordion-expanded')))) {
    await accordion.locator('ion-item[slot="header"]').click();
  }
  const [dialog] = await Promise.all([
    page.waitForEvent('dialog'),
    accordion.getByRole('button', { name: 'Add to Cart' }).click(),
  ]);
  const message = dialog.message();
  await dialog.accept();
  return message;
}

test.describe('Cart', () => {
  test.beforeEach(async ({ page }) => {
    await mockPastaApi(page);
    await loginAs(page);
  });

  test('TC-CRT-01 cart kosong: header kolom tampil, tidak ada item, Grand Total 0', async ({ page }) => {
    await gotoCart(page);

    const header = page.locator('app-cart ion-row').first();
    for (const col of ['Name', 'Price', 'Num', 'Total']) {
      await expect(header).toContainText(col);
    }
    await expect(itemRows(page)).toHaveCount(0);
    await expect(grandTotal(page)).toHaveText('0');
  });

  test('TC-CRT-02 add item baru dari halaman Pasta: alert sukses dan item masuk cart dengan qty 1', async ({ page }) => {
    await gotoPasta(page);
    const message = await addToCart(page, ITEM.shrimp.name);
    expect(message).toBe('Item added successfully.');

    await gotoCart(page);
    const row = rowOf(page, ITEM.shrimp.name);
    await expect(itemRows(page)).toHaveCount(1);
    await expectNum(row, 1);
    await expect(totalOf(row)).toHaveText('42000');
    await expect(grandTotal(page)).toHaveText('42000');
  });

  test('TC-CRT-03 add item yang sama dua kali: tidak duplikat, qty jadi 2', async ({ page }) => {
    await gotoPasta(page);
    await addToCart(page, ITEM.shrimp.name);
    await addToCart(page, ITEM.shrimp.name);

    await gotoCart(page);
    const row = rowOf(page, ITEM.shrimp.name);
    await expect(itemRows(page)).toHaveCount(1);
    await expectNum(row, 2);
    await expect(totalOf(row)).toHaveText('84000');
  });

  test('TC-CRT-04 tombol +: qty bertambah 1, total baris dan Grand Total ikut berubah', async ({ page }) => {
    await seedCart(page, [{ ...ITEM.shrimp, num: 1 }]);
    const row = rowOf(page, ITEM.shrimp.name);

    await plusBtn(row).click();

    await expectNum(row, 2);
    await expect(totalOf(row)).toHaveText('84000');
    await expect(grandTotal(page)).toHaveText('84000');
  });

  test('TC-CRT-05 tombol - saat qty > 1: qty turun 1 dan item tetap ada', async ({ page }) => {
    await seedCart(page, [{ ...ITEM.shrimp, num: 3 }]);
    const row = rowOf(page, ITEM.shrimp.name);

    await minusBtn(row).click();

    await expect(itemRows(page)).toHaveCount(1);
    await expectNum(row, 2);
    await expect(totalOf(row)).toHaveText('84000');
  });

  test('TC-CRT-06 tombol - saat qty = 1: item dihapus, item lain tidak berubah', async ({ page }) => {
    await seedCart(page, [
      { ...ITEM.shrimp, num: 1 },
      { ...ITEM.chicken, num: 2 },
    ]);

    await minusBtn(rowOf(page, ITEM.shrimp.name)).click();

    await expect(rowOf(page, ITEM.shrimp.name)).toHaveCount(0);
    await expect(itemRows(page)).toHaveCount(1);
    await expectNum(rowOf(page, ITEM.chicken.name), 2);
  });

  test('TC-CRT-07 Grand Total = jumlah (harga x qty) semua item dan update setelah + / -', async ({ page }) => {
    await seedCart(page, [
      { ...ITEM.shrimp, num: 2 },
      { ...ITEM.chicken, num: 1 },
      { ...ITEM.rattle, num: 3 },
    ]);
    await expect(grandTotal(page)).toHaveText('227000');

    await plusBtn(rowOf(page, ITEM.chicken.name)).click();
    await expect(grandTotal(page)).toHaveText('262000');

    await minusBtn(rowOf(page, ITEM.rattle.name)).click();
    await expect(grandTotal(page)).toHaveText('226000');
  });

  test('TC-CRT-08 reload halaman: isi cart tetap (tersimpan di IndexedDB)', async ({ page }) => {
    await seedCart(page, [
      { ...ITEM.shrimp, num: 2 },
      { ...ITEM.chicken, num: 1 },
    ]);

    await page.reload();

    await expect(itemRows(page)).toHaveCount(2);
    await expectNum(rowOf(page, ITEM.shrimp.name), 2);
    await expect(grandTotal(page)).toHaveText('119000');
  });

  test('TC-CRT-09 klik + dua kali cepat (double click): qty harus bertambah 2', async ({ page }) => {
    await seedCart(page, [{ ...ITEM.shrimp, num: 1 }]);
    const row = rowOf(page, ITEM.shrimp.name);

    await plusBtn(row).dblclick();

    await expectNum(row, 3);
  });
});
