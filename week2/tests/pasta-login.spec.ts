
import { test, expect, type Page } from '@playwright/test';

const username = process.env.PASTA_TEST_USERNAME ?? '';
const password = process.env.PASTA_TEST_PASSWORD ?? '';

const kolomUsername = 'ion-input[label="Username"] input';
const kolomPassword = 'ion-input[label="Password"] input';

test.beforeEach(() => {
  if (!username || !password) {
    throw new Error('Jalankan uji-login.cmd untuk memberikan akun uji.');
  }
});

async function cobaLogin(
  page: Page,
  passwordUji: string,
  pesanDiharapkan: string
) {
  await page.goto('/home', { waitUntil: 'domcontentloaded' });
  await page.locator(kolomUsername).fill(username);
  await page.locator(kolomPassword).fill(passwordUji);

  let pesanAktual = '';

  page.once('dialog', async (dialog) => {
    pesanAktual = dialog.message();
    await dialog.accept();
  });

  await page.locator('ion-button')
    .filter({ hasText: /^login$/i })
    .click();

  await expect.poll(() => pesanAktual, { timeout: 10_000 })
    .toBe(pesanDiharapkan);
}

test('TC-LGN-01 - Password benar bisa login', async ({ page }) => {
  await cobaLogin(page, password, 'success');
  await expect(page.locator('ion-tab-button[tab="home"]')).toBeVisible();
});

test('TC-LGN-02 - Password salah ditolak', async ({ page }) => {
  await cobaLogin(page, password + '_salah', 'Username atau password salah');
  await expect(page.locator(kolomPassword)).toBeVisible();
});

test('TC-LGN-03 - Password kosong ditolak', async ({ page }) => {
  await cobaLogin(page, '', 'Username dan password harus diisi.');
  await expect(page.locator(kolomPassword)).toBeVisible();
});
