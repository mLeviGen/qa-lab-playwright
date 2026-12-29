const { test, expect } = require('@playwright/test');

test.use({ extraHTTPHeaders: {} });

const cards = (page) => page.locator('li.ec_product_li');

test.describe('AcademyBugs: каталог', () => {
  test('TC-05 Сортування за ціною від меншої до більшої', async ({ page }) => {
    await page.goto('https://academybugs.com/find-bugs/');
    await page.locator('select').first().selectOption({ label: 'Price Low-High' });
    await expect(page).toHaveURL(/filternum=1/);
    await expect(cards(page).first()).toContainText('Flamingo Tshirt', { ignoreCase: true });

    // Чинна ціна картки остання: стара ціна товару зі знижкою стоїть перед нею.
    const texts = await cards(page).allInnerTexts();
    const prices = texts
      .map((text) => text.match(/\$[\d,]+\.\d{2}/g))
      .filter(Boolean)
      .map((found) => Number(found.at(-1).replace(/[$,]/g, '')));

    expect(prices.length).toBeGreaterThan(10);
    expect(prices).toEqual([...prices].sort((a, b) => a - b));
  });

  test('TC-07 Пошук товару за словом jeans', async ({ page }) => {
    await page.goto('https://academybugs.com/store/dnk-yellow-shoes/');
    const widget = page.locator('.ec_search_widget').first();
    await widget.locator('input[name="ec_search"]').fill('jeans');
    await widget.getByRole('button', { name: 'Search' }).click();

    await expect(page).toHaveURL(/ec_search=jeans/);
    await expect(cards(page)).toHaveCount(3);
    for (const text of await cards(page).allInnerTexts()) {
      expect(text.toLowerCase()).toContain('jeans');
    }
  });
});
