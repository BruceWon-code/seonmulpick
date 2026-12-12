import { recommend, QUESTIONS, labelOf } from './recommend.js';
import { renderCard } from './card.js';

const data = JSON.parse(document.getElementById('quiz-data').textContent);
const form = document.getElementById('quiz');
const steps = [...form.querySelectorAll('.step')];
const result = document.getElementById('result');
let current = 0;

function answered(i) {
  return !!form.querySelector(`input[name="${QUESTIONS[i].key}"]:checked`);
}
function show(i) {
  steps.forEach((s, k) => { s.hidden = k !== i; });
  current = i;
  steps[i].querySelector('legend').focus({ preventScroll: true });
  window.scrollTo({ top: form.offsetTop - 20 });
}
function warn(i) {
  steps[i].querySelector('.hint').textContent = '답을 하나 골라 주세요.';
}

form.addEventListener('click', (e) => {
  if (e.target.closest('[data-next]')) {
    if (!answered(current)) return warn(current);
    show(current + 1);
  } else if (e.target.closest('[data-prev]')) {
    show(current - 1);
  }
});
form.addEventListener('change', (e) => {
  const step = e.target.closest('.step');
  step.querySelector('.hint').textContent = '';
});
form.addEventListener('submit', (e) => {
  e.preventDefault();
  if (!answered(current)) return warn(current);
  const answers = Object.fromEntries(new FormData(form));
  const picks = recommend(data.items, answers);
  document.getElementById('picks').innerHTML = picks.map((p) => renderCard(p, data.icons[p.icon] || '', { reason: p.reason })).join('');
  document.getElementById('result-summary').textContent =
    `고른 답: ${QUESTIONS.map((q) => labelOf(q.key, answers[q.key])).join(', ')}`;
  form.hidden = true;
  result.hidden = false;
  const t = document.getElementById('result-title');
  t.focus();
  window.scrollTo({ top: result.offsetTop - 20 });
});
document.getElementById('restart').addEventListener('click', () => {
  form.reset();
  result.hidden = true;
  form.hidden = false;
  show(0);
});
