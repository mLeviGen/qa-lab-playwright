const COLORS = {
  blue: '#257de0',
  lightBlue: '#84b9f3',
  green: '#0aac23',
  darkGreen: '#006c10',
  red: '#dc3c3d',
  orange: '#f18a59',
  gray: '#b5b5b5',
  text: '#191919',
};

const byId = (id) => document.getElementById(id);
const { autotests, defects, responseTime, stress } = QA_DATA;

Chart.defaults.font.size = 13;
Chart.defaults.color = '#555';
Chart.defaults.maintainAspectRatio = false;
Chart.defaults.animation = false;
Chart.defaults.plugins.legend.position = 'bottom';

// Підписує кожен стовпець його значенням.
const barLabels = {
  id: 'barLabels',
  afterDatasetsDraw(chart) {
    const { ctx } = chart;
    ctx.save();
    ctx.fillStyle = COLORS.text;
    ctx.font = '12px "Segoe UI", Arial, sans-serif';
    ctx.textAlign = 'center';
    chart.data.datasets.forEach((dataset, index) => {
      if (dataset.type === 'line') return;
      chart.getDatasetMeta(index).data.forEach((bar, i) => {
        ctx.fillText(dataset.data[i], bar.x, bar.y - 5);
      });
    });
    ctx.restore();
  },
};

// Показує підсумок у центрі кільцевої діаграми.
const centerText = {
  id: 'centerText',
  afterDraw(chart) {
    const { ctx } = chart;
    const { x, y } = chart.getDatasetMeta(0).data[0];
    const total = chart.data.datasets[0].data.reduce((sum, value) => sum + value, 0);
    const passed = autotests.ui.passed + autotests.api.passed;
    ctx.save();
    ctx.fillStyle = COLORS.text;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.font = 'bold 28px "Segoe UI", Arial, sans-serif';
    ctx.fillText(`${passed} / ${total}`, x, y - 8);
    ctx.font = '13px "Segoe UI", Arial, sans-serif';
    ctx.fillText('пройдено', x, y + 16);
    ctx.restore();
  },
};

byId('source').textContent = autotests.source;
new Chart(byId('autotests'), {
  type: 'doughnut',
  data: {
    labels: [
      `UI Passed: ${autotests.ui.passed}`,
      `API Passed: ${autotests.api.passed}`,
      `Failed: ${autotests.ui.failed + autotests.api.failed}`,
      `Skipped: ${autotests.ui.skipped + autotests.api.skipped}`,
    ],
    datasets: [{
      data: [
        autotests.ui.passed,
        autotests.api.passed,
        autotests.ui.failed + autotests.api.failed,
        autotests.ui.skipped + autotests.api.skipped,
      ],
      backgroundColor: [COLORS.green, COLORS.darkGreen, COLORS.red, COLORS.gray],
    }],
  },
  options: { cutout: '65%' },
  plugins: [centerText],
});

new Chart(byId('defects'), {
  type: 'bar',
  data: {
    labels: defects.severities,
    datasets: [
      { label: 'UI Frontend', data: defects.ui, backgroundColor: COLORS.blue, borderRadius: 4, maxBarThickness: 44 },
      { label: 'Backend API', data: defects.api, backgroundColor: '#f47230', borderRadius: 4, maxBarThickness: 44 },
    ],
  },
  options: {
    scales: {
      x: { grid: { display: false } },
      y: { beginAtZero: true, suggestedMax: 4, ticks: { precision: 0 }, grid: { color: '#ececec' } },
    },
  },
  plugins: [barLabels],
});

// Для p95 і max використано помаранчевий і червоний, решта метрик сині.
const highlighted = (metric) => metric === 'p95' || metric === 'max';
new Chart(byId('response'), {
  type: 'bar',
  data: {
    labels: responseTime.metrics,
    datasets: [
      {
        label: '5 RPS',
        data: responseTime.warmup,
        backgroundColor: responseTime.metrics.map((m) => (highlighted(m) ? COLORS.orange : COLORS.lightBlue)),
        maxBarThickness: 36,
      },
      {
        label: '50 RPS',
        data: responseTime.stress,
        backgroundColor: responseTime.metrics.map((m) => (highlighted(m) ? COLORS.red : COLORS.blue)),
        maxBarThickness: 36,
      },
      {
        type: 'line',
        label: `Поріг SLA: ${responseTime.slaMs} мс (для p95)`,
        data: responseTime.metrics.map(() => responseTime.slaMs),
        borderColor: COLORS.text,
        backgroundColor: COLORS.text,
        borderDash: [6, 5],
        borderWidth: 2,
        pointRadius: 0,
      },
    ],
  },
  options: {
    scales: {
      x: { grid: { display: false } },
      y: { beginAtZero: true, suggestedMax: 600, grid: { color: '#ececec' } },
    },
  },
  plugins: [barLabels],
});

const total = stress.ok + stress.timeouts;
byId('success').textContent = `${((stress.ok / total) * 100).toFixed(1)}%`;
byId('timeouts').textContent = stress.timeouts;
byId('rps').textContent = stress.rps;
new Chart(byId('reliability'), {
  type: 'pie',
  data: {
    labels: [`HTTP 200: ${stress.ok}`, `ETIMEDOUT: ${stress.timeouts}`],
    datasets: [{ data: [stress.ok, stress.timeouts], backgroundColor: [COLORS.green, COLORS.red], borderWidth: 0 }],
  },
});
