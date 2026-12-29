# QA Lab: AcademyBugs і Swagger Petstore

Навчальний проєкт з аналізу якості ПЗ: UI-тести, API-тести та навантажувальне тестування.

## Склад

| Шлях | Призначення |
|---|---|
| `tests/ui_cart.spec.js` | TC-01 картка товару, TC-03 кошик |
| `tests/ui_catalog.spec.js` | TC-05 сортування, TC-07 пошук |
| `tests/api_pet.spec.js` | API-01 цикл CRUD, API-02 пошук за статусом і 404 |
| `tests/api_store.spec.js` | API-03 замовлення, API-04 інвентар |
| `load-test.yml` | сценарії Artillery: warmup (5 RPS) і stress (50 RPS) |
| `docker-compose.yml` | локальна копія Petstore для навантаження |
| `dashboard/index.html` | підсумковий QA-дашборд, відкривається у браузері |
| `.github/workflows/playwright.yml` | запуск тестів у GitHub Actions |

## Функціональні тести

```bash
npm ci
npx playwright install chromium
npm test
npm run report
```

Експеримент із синхронізацією: `KEEP_PET=1 npx playwright test api_pet` залишає запис на сервері й друкує його `petId`.
У PowerShell: `$env:KEEP_PET=1; npx playwright test api_pet; Remove-Item Env:KEEP_PET`.

## Навантажувальні тести

Навантаження спрямоване на локальну копію, щоб не перевантажувати публічний сервер.

```bash
npm run petstore:up
npm run load:warmup
npm run load:stress
npm run petstore:down
```
