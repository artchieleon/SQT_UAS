# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: pasta-login.spec.ts >> TC-LGN-03 - Password kosong ditolak
- Location: tests\pasta-login.spec.ts:50:1

# Error details

```
Error: expect(received).toBe(expected) // Object.is equality

Expected: "Username dan password harus diisi."
Received: "Username atau password salah"

Call Log:
- Timeout 10000ms exceeded while waiting on the predicate
```

# Page snapshot

```yaml
- main [ref=e3]:
  - generic [ref=e7]:
    - generic:
      - generic [ref=e14]:
        - generic [aria-hidden]:
          - generic: Username
        - textbox "Username" [ref=e16]:
          - /placeholder: ""
          - text: user1
      - generic [ref=e23]:
        - generic [aria-hidden]:
          - generic: Password
        - textbox "Password" [ref=e25]:
          - /placeholder: ""
      - button "Login" [ref=e27] [cursor=pointer]
```

# Test source

```ts
  1  | 
  2  | import { test, expect, type Page } from '@playwright/test';
  3  | 
  4  | const username = process.env.PASTA_TEST_USERNAME ?? '';
  5  | const password = process.env.PASTA_TEST_PASSWORD ?? '';
  6  | 
  7  | const kolomUsername = 'ion-input[label="Username"] input';
  8  | const kolomPassword = 'ion-input[label="Password"] input';
  9  | 
  10 | test.beforeEach(() => {
  11 |   if (!username || !password) {
  12 |     throw new Error('Jalankan uji-login.cmd untuk memberikan akun uji.');
  13 |   }
  14 | });
  15 | 
  16 | async function cobaLogin(
  17 |   page: Page,
  18 |   passwordUji: string,
  19 |   pesanDiharapkan: string
  20 | ) {
  21 |   await page.goto('/home', { waitUntil: 'domcontentloaded' });
  22 |   await page.locator(kolomUsername).fill(username);
  23 |   await page.locator(kolomPassword).fill(passwordUji);
  24 | 
  25 |   let pesanAktual = '';
  26 | 
  27 |   page.once('dialog', async (dialog) => {
  28 |     pesanAktual = dialog.message();
  29 |     await dialog.accept();
  30 |   });
  31 | 
  32 |   await page.locator('ion-button')
  33 |     .filter({ hasText: /^login$/i })
  34 |     .click();
  35 | 
  36 |   await expect.poll(() => pesanAktual, { timeout: 10_000 })
> 37 |     .toBe(pesanDiharapkan);
     |      ^ Error: expect(received).toBe(expected) // Object.is equality
  38 | }
  39 | 
  40 | test('TC-LGN-01 - Password benar bisa login', async ({ page }) => {
  41 |   await cobaLogin(page, password, 'success');
  42 |   await expect(page.locator('ion-tab-button[tab="home"]')).toBeVisible();
  43 | });
  44 | 
  45 | test('TC-LGN-02 - Password salah ditolak', async ({ page }) => {
  46 |   await cobaLogin(page, password + '_salah', 'Username atau password salah');
  47 |   await expect(page.locator(kolomPassword)).toBeVisible();
  48 | });
  49 | 
  50 | test('TC-LGN-03 - Password kosong ditolak', async ({ page }) => {
  51 |   await cobaLogin(page, '', 'Username dan password harus diisi.');
  52 |   await expect(page.locator(kolomPassword)).toBeVisible();
  53 | });
  54 | 
```