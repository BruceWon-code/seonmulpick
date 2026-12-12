import { deviceKwh, addedCost, monthlyBill } from './heating.js';

const { tariff, devices, defaults } = JSON.parse(document.getElementById('heating-data').textContent);
const $ = (id) => document.getElementById(id);
const won = (n) => n.toLocaleString('ko-KR');
const num = (el, fallback, max) => {
  const v = Number(el.value);
  if (!Number.isFinite(v) || v < 0) return fallback;
  return Math.min(v, max);
};

function update() {
  const hours = num($('hours'), defaults.hours, 24);
  const base = num($('base'), defaults.baseKwh, 5000);
  $('hours-out').textContent = `${hours}시간`;
  $('base-bill').textContent = `지금 청구액(추정): ${won(monthlyBill(base, tariff, 12).total)}원`;
  const rows = devices.map((d) => {
    const watts = num($(`w-${d.id}`), d.watts, 5000);
    const duty = num($(`d-${d.id}`), d.duty, 100) / 100;
    const kwh = deviceKwh({ watts, duty }, hours, defaults.days);
    return { d, kwh, ...addedCost(base, kwh, tariff, 12) };
  });
  const max = Math.max(...rows.map((r) => r.cost), 1);
  for (const r of rows) {
    const box = document.querySelector(`[data-device="${r.d.id}"]`);
    box.querySelector('[data-out="cost"]').innerHTML = `+${won(r.cost)}원 <small>/ 한 달</small>`;
    box.querySelector('[data-out="bar"]').style.width = `${Math.max(2, (r.cost / max) * 100)}%`;
    box.querySelector('[data-out="kwh"]').textContent = `한 달 약 ${r.kwh.toLocaleString('ko-KR')}kWh 더 써요`;
  }
}
document.getElementById('calc').addEventListener('input', update);
document.querySelector('.devices').addEventListener('input', update);
update();
