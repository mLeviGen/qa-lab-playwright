const { test, expect } = require('@playwright/test');

const newId = () => Date.now() * 100 + Math.floor(Math.random() * 100);

test.describe('Petstore API: /pet', () => {
  test('API-01 Повний цикл CRUD улюбленця', async ({ request }) => {
    const id = newId();
    const pet = { id, name: 'QA-Student-Cat', photoUrls: [], status: 'available' };

    const created = await request.post('pet', { data: pet });
    expect(created.status()).toBe(200);
    expect(await created.json()).toMatchObject({ id, name: pet.name });

    // Публічний сервер інколи віддає щойно змінені дані із затримкою, тому читання повторюється.
    await expect.poll(async () => (await request.get(`pet/${id}`)).status()).toBe(200);

    const updated = await request.put('pet', { data: { ...pet, name: 'QA-Student-Cat-2', status: 'sold' } });
    expect(updated.status()).toBe(200);
    await expect
      .poll(async () => (await (await request.get(`pet/${id}`)).json()).name)
      .toBe('QA-Student-Cat-2');

    // Експеримент із синхронізацією: KEEP_PET=1 залишає запис для перевірки у Swagger UI.
    if (process.env.KEEP_PET) {
      console.log(`Запис залишено на сервері, petId = ${id}`);
      return;
    }

    expect((await request.delete(`pet/${id}`)).status()).toBe(200);
    await expect.poll(async () => (await request.get(`pet/${id}`)).status()).toBe(404);
  });

  test('API-02 Пошук за статусом і 404 для відсутнього улюбленця', async ({ request }) => {
    const found = await request.get('pet/findByStatus', { params: { status: 'available' } });
    expect(found.status()).toBe(200);
    const pets = await found.json();
    expect(pets.length).toBeGreaterThan(0);
    expect(pets.every((pet) => pet.status === 'available')).toBe(true);

    const missing = await request.get(`pet/${newId()}`);
    expect(missing.status()).toBe(404);
    expect((await missing.json()).message).toBe('Pet not found');
  });
});
