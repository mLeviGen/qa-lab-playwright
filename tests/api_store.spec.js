const { test, expect } = require('@playwright/test');

test.describe('Petstore API: /store', () => {
  test('API-03 Життєвий цикл замовлення', async ({ request }) => {
    const id = Date.now() * 100 + Math.floor(Math.random() * 100);
    const order = { id, petId: 1, quantity: 2, status: 'placed', complete: true };

    const created = await request.post('store/order', { data: order });
    expect(created.status()).toBe(200);
    expect(await created.json()).toMatchObject(order);

    await expect.poll(async () => (await request.get(`store/order/${id}`)).status()).toBe(200);
    expect((await request.delete(`store/order/${id}`)).status()).toBe(200);
    await expect.poll(async () => (await request.get(`store/order/${id}`)).status()).toBe(404);
  });

  test('API-04 Залишки інвентарю', async ({ request }) => {
    const response = await request.get('store/inventory');
    expect(response.status()).toBe(200);

    const inventory = await response.json();
    expect(inventory).toHaveProperty('available');
    for (const count of Object.values(inventory)) {
      expect(Number.isInteger(count)).toBe(true);
      expect(count).toBeGreaterThanOrEqual(0);
    }
  });
});
