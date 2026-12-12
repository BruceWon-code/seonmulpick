// 주택용 저압 전기요금 계산 (브라우저·Node 공용, 순수 함수)
// 규칙: 기본요금은 전체 사용량이 속한 구간의 값, 전력량요금은 누진 구간별 합산.
// 기후환경요금·연료비조정요금은 kWh당 단가. 부가세 10%(원 미만 반올림),
// 전력산업기반기금(10원 미만 절사), 청구액 10원 미만 절사.

export function energyCharge(kwh, tariff, month) {
  let rest = kwh;
  let prev = 0;
  let sum = 0;
  for (const t of tariff.tiers) {
    const cap = t.upTo == null ? Infinity : t.upTo;
    const inTier = Math.max(0, Math.min(rest, cap - prev));
    sum += inTier * t.rate;
    rest -= inTier;
    prev = cap;
    if (rest <= 0) break;
  }
  const su = tariff.winterSuperUser;
  if (su && su.months.includes(month) && kwh > su.over) {
    // 1,000kWh 초과분은 3단계 단가 대신 슈퍼유저 단가
    const last = tariff.tiers[tariff.tiers.length - 1].rate;
    sum += (kwh - su.over) * (su.rate - last);
  }
  return Math.floor(sum + 1e-9);
}

export function basicCharge(kwh, tariff) {
  let prev = 0;
  for (const t of tariff.tiers) {
    const cap = t.upTo == null ? Infinity : t.upTo;
    if (kwh <= cap) return t.basic;
    prev = cap;
  }
  return tariff.tiers[tariff.tiers.length - 1].basic;
}

export function monthlyBill(kwh, tariff, month = 12) {
  const k = Math.max(0, Math.round(kwh));
  const basic = basicCharge(k, tariff);
  const energy = energyCharge(k, tariff, month);
  const climate = Math.floor(k * tariff.climateRate + 1e-9);
  const fuel = Math.floor(k * tariff.fuelAdjustRate + 1e-9);
  const subtotal = basic + energy + climate + fuel;
  const vat = Math.round(subtotal * tariff.vat);
  const fund = Math.floor((subtotal * tariff.fundRate) / 10 + 1e-9) * 10;
  const total = Math.floor((subtotal + vat + fund) / 10) * 10;
  return { kwh: k, basic, energy, climate, fuel, subtotal, vat, fund, total };
}

// 기기 한 달 사용량(kWh): 정격(W) × 평균 가동률 × 하루 시간 × 일수 / 1000
export function deviceKwh({ watts, duty }, hoursPerDay, days = 30) {
  return (watts * duty * hoursPerDay * days) / 1000;
}

// 기존 사용량에 기기를 더했을 때 늘어나는 청구액 (누진 반영)
export function addedCost(baseKwh, addKwh, tariff, month = 12) {
  const before = monthlyBill(baseKwh, tariff, month);
  const after = monthlyBill(baseKwh + addKwh, tariff, month);
  return { kwh: after.kwh - before.kwh, cost: after.total - before.total, before, after };
}
