const { test, expect } = require('@playwright/test');

// extraHTTPHeaders із конфігурації призначені для API, браузеру вони не потрібні.
test.use({ extraHTTPHeaders: {} });

test.describe('AcademyBugs: картка товару та кошик', () => {
  test('TC-01 Перехід на сторінку товару DNK Yellow Shoes', async ({ page }) => {
    await page.goto('https://academybugs.com/find-bugs/');
    await page.getByRole('link', { name: 'DNK Yellow Shoes', exact: true }).first().click();

    await expect(page).toHaveURL(/\/store\/dnk-yellow-shoes\//);
    await expect(page.locator('h1').first()).toHaveText('DNK Yellow Shoes');
  });

  test('TC-03 Додавання Blue Tshirt у кошик', async ({ page }) => {
    await page.goto('https://academybugs.com/store/blue-tshirt/');
    await page.getByRole('button', { name: 'ADD TO CART' }).click();

    await expect(page).toHaveURL(/my-cart/);
    await expect(page.getByRole('link', { name: 'Blue Tshirt', exact: true })).toBeVisible();
    await expect(page.locator('input.ec_quantity')).toHaveValue('1');
  });
});
