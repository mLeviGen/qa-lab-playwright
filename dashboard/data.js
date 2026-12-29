// Результати вимірювань від 22.12.2026. Після нового прогону змініть значення тут.
const QA_DATA = {
  autotests: {
    source: 'Локальний прогін Playwright, 22.12.2026',
    ui: { passed: 4, failed: 0, skipped: 0 },
    api: { passed: 4, failed: 0, skipped: 0 },
  },
  defects: {
    severities: ['Critical', 'Major', 'Minor'],
    ui: [3, 2, 0],
    api: [0, 1, 3],
  },
  responseTime: {
    metrics: ['min', 'median', 'mean', 'p95', 'max'],
    warmup: [3, 4, 8.8, 19.9, 126],
    stress: [0, 3, 2.9, 5, 47],
    slaMs: 500,
  },
  stress: { ok: 1000, timeouts: 0, rps: 50 },
};
