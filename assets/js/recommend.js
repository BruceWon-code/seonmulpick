// 부모님 선물 퀴즈 추천 로직 (순수 함수, 테스트 가능)
export const QUESTIONS = [
  { key: 'budget', title: '예산은 얼마쯤 생각하세요?', options: [
    { value: 'b3', label: '3만원 이하', range: [0, 3] },
    { value: 'b5', label: '5만원 안팎', range: [3, 6] },
    { value: 'b10', label: '10만원 안팎', range: [6, 12] },
    { value: 'b20', label: '20만원 이상', range: [12, 99] },
  ] },
  { key: 'interest', title: '받는 분은 무엇을 좋아하세요?', options: [
    { value: 'health', label: '건강 챙기기', hint: '운동, 건강 관리' },
    { value: 'kitchen', label: '요리·살림', hint: '차, 음식, 집안일' },
    { value: 'outdoor', label: '산책·나들이', hint: '걷기, 모임, 여행' },
    { value: 'home', label: '집에서 쉬기', hint: 'TV, 라디오, 독서' },
  ] },
  { key: 'concern', title: '요즘 몸 어디가 가장 불편하세요?', options: [
    { value: 'shoulder', label: '어깨·허리가 뭉쳐요' },
    { value: 'knee', label: '무릎·다리가 불편해요' },
    { value: 'cold', label: '추위를 많이 타요' },
    { value: 'eye', label: '눈이 침침해요' },
    { value: 'none', label: '특별히 없어요' },
  ] },
  { key: 'pattern', title: '하루를 주로 어떻게 보내세요?', options: [
    { value: 'indoor', label: '집에 주로 계세요' },
    { value: 'outdoor', label: '밖에 자주 나가세요' },
    { value: 'working', label: '아직 일을 하세요' },
  ] },
  { key: 'style', title: '어떤 선물이 좋을까요?', options: [
    { value: 'practical', label: '매일 쓰는 실용적인 것' },
    { value: 'mood', label: '받으면 기분 좋은 것' },
    { value: 'lasting', label: '오래 두고 쓰는 것' },
  ] },
];

const WEIGHT = { interest: 2, concern: 3, pattern: 2, style: 2 };

export function budgetRange(value) {
  const o = QUESTIONS[0].options.find((x) => x.value === value);
  return o ? o.range : [0, 99];
}

function fits(item, [lo, hi]) {
  return item.priceMin <= hi && item.priceMax >= lo;
}
function distance(item, [lo, hi]) {
  if (fits(item, [lo, hi])) return 0;
  return item.priceMin > hi ? item.priceMin - hi : lo - item.priceMax;
}

export function labelOf(key, value) {
  const q = QUESTIONS.find((x) => x.key === key);
  const o = q && q.options.find((x) => x.value === value);
  return o ? o.label : '';
}

export function recommend(items, answers, n = 3) {
  const range = budgetRange(answers.budget);
  const pool = items.filter((i) => i.group === 'parents');
  const scored = pool.map((item, idx) => {
    let score = 0;
    const matched = [];
    for (const k of Object.keys(WEIGHT)) {
      const v = answers[k];
      if (v && v !== 'none' && item.tags.includes(v)) {
        score += WEIGHT[k];
        matched.push(k);
      }
    }
    return { item, idx, score, matched, fit: fits(item, range), dist: distance(item, range) };
  });
  scored.sort((a, b) => (b.fit - a.fit) || (a.dist - b.dist) || (b.score - a.score) || (a.idx - b.idx));
  const picked = [];
  const icons = new Set();
  // 같은 모양(아이콘)이 겹치지 않게 먼저 고르고, 모자라면 채운다
  for (const s of scored) {
    if (picked.length >= n) break;
    if (!icons.has(s.item.icon)) { picked.push(s); icons.add(s.item.icon); }
  }
  for (const s of scored) {
    if (picked.length >= n) break;
    if (!picked.includes(s)) picked.push(s);
  }
  return picked.map((s) => ({
    ...s.item,
    inBudget: s.fit,
    reason: reasonText(s, answers),
  }));
}

const REASON = {
  interest: { health: '건강 챙기기를 좋아하시는', kitchen: '요리·살림을 좋아하시는', outdoor: '산책·나들이를 좋아하시는', home: '집에서 쉬는 걸 좋아하시는' },
  concern: { shoulder: '어깨·허리가 뭉치는', knee: '무릎·다리가 불편한', cold: '추위를 많이 타시는', eye: '눈이 침침한' },
};

function reasonText(s, answers) {
  const k = s.matched.includes('concern') ? 'concern' : s.matched.includes('interest') ? 'interest' : null;
  const base = k ? `${REASON[k][answers[k]]} 분께 맞춰 골랐어요.` : '';
  return s.fit ? base : `${base} 예산에 딱 맞는 상품이 적어서 가장 가까운 가격대를 골랐어요.`.trim();
}
