# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: pasta-read-update-delete.spec.ts >> TC-DEL-01 hapus menu
- Location: tests\pasta-read-update-delete.spec.ts:138:1

# Error details

```
Error: expect(locator).toHaveCount(expected) failed

Locator:  locator('app-pasta ion-grid').getByText('Uji PW 1797245561078')
Expected: 0
Received: 1
Timeout:  5000ms

Call log:
  - Expect "toHaveCount" locator('app-pasta ion-grid').getByText('Uji PW 1797245561078') with timeout 5000ms
  - waiting for locator('app-pasta ion-grid').getByText('Uji PW 1797245561078')
    14 × locator resolved to 1 element
       - unexpected value "1"

```

# Page snapshot

```yaml
- generic [ref=e2]:
  - generic [ref=e4]:
    - banner [ref=e5]:
      - generic [ref=e7]:
        - button "menu" [ref=e10] [cursor=pointer]
        - generic [ref=e13]: Pasta
      - tablist [ref=e19]:
        - generic:
          - generic [ref=e20] [cursor=pointer]:
            - tab "Accordion"
          - generic [ref=e21] [cursor=pointer]:
            - tab "Card"
          - generic [ref=e22] [cursor=pointer]:
            - tab "Grid" [selected]
      - generic [ref=e32]:
        - generic [aria-hidden]:
          - generic: "Cari pasta :"
        - textbox "Cari pasta :" [ref=e34]:
          - /placeholder: ""
    - main [ref=e35]:
      - generic [ref=e38]:
        - generic:
          - generic [ref=e39]:
            - generic:
              - list [ref=e41]:
                - listitem [ref=e42]
                - listitem [ref=e48]:
                  - link "SALMON AGLIO OLIO" [ref=e49] [cursor=pointer]:
                    - /url: /pastadetail/1
              - list [ref=e53]:
                - listitem [ref=e54]
                - listitem [ref=e60]:
                  - link "CLASSIC FETTUCCINE" [ref=e61] [cursor=pointer]:
                    - /url: /pastadetail/2
          - generic [ref=e64]:
            - generic:
              - list [ref=e66]:
                - listitem [ref=e67]
                - listitem [ref=e73]:
                  - link "CHEESE LAVA" [ref=e74] [cursor=pointer]:
                    - /url: /pastadetail/3
              - list [ref=e78]:
                - listitem [ref=e79]
                - listitem [ref=e85]:
                  - link "CREAMY TRUFFLE" [ref=e86] [cursor=pointer]:
                    - /url: /pastadetail/4
          - generic [ref=e89]:
            - generic:
              - list [ref=e91]:
                - listitem [ref=e92]
                - listitem [ref=e98]:
                  - link "SALMON MENTAIKO" [ref=e99] [cursor=pointer]:
                    - /url: /pastadetail/5
              - list [ref=e103]:
                - listitem [ref=e104]
                - listitem [ref=e110]:
                  - link "Pasta Tes" [ref=e111] [cursor=pointer]:
                    - /url: /pastadetail/39
          - list [ref=e116]:
            - listitem [ref=e117]
            - listitem [ref=e123]:
              - link "Uji PW 1797245561078" [ref=e124] [cursor=pointer]:
                - /url: /pastadetail/119
  - tablist [ref=e127]:
    - generic:
      - tab "Home" [ref=e129] [cursor=pointer]
      - tab "List" [ref=e138] [cursor=pointer]
      - tab "Setting" [ref=e149] [cursor=pointer]
```

# Test source

```ts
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
  84  |   await expect(page.getByText('Detail', { exact: true })).toBeVisible();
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
> 143 |   await expect(page.locator('app-pasta ion-grid').getByText(menu.name)).toHaveCount(0);
      |                                                                         ^ Error: expect(locator).toHaveCount(expected) failed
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