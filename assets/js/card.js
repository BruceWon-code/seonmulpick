// 추천 카드 HTML (빌드·브라우저 공용). url이 없으면 버튼을 꺼 둔다.
const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

export function buyButton(item) {
  if (item.url) {
    return `<a class="btn btn-yuzu btn-block" href="${esc(item.url)}" target="_blank" rel="sponsored nofollow noopener" data-product="${esc(item.id)}">이 조건으로 상품 보기</a>
<p class="link-note">판매 사이트의 검색 결과로 이동해요. 위 기준을 하나씩 대조해 고르세요.</p>`;
  }
  return `<button class="btn btn-block" type="button" disabled>링크 준비 중</button>
<p class="link-note">상품 링크를 준비하고 있어요. 위 고르는 기준을 먼저 확인해 보세요.</p>`;
}

export function renderCard(item, iconSvg, opts = {}) {
  const h = opts.headingLevel || 3;
  const reason = opts.reason ? `<p class="note">${esc(opts.reason)}</p>` : '';
  return `<article class="pick" id="${esc(item.id)}">
  <div class="pick-top">
    <div class="ico">${iconSvg}</div>
    <div>
      <span class="price">${esc(item.budget)}</span>
      <h${h}>${esc(item.type)}</h${h}>
    </div>
  </div>
  <p class="why">${esc(item.why)}</p>
  ${reason}
  <p class="criteria-title">살 때 확인할 것</p>
  <ul class="checks">${item.criteria.map((c) => `<li>${esc(c)}</li>`).join('')}</ul>
  ${buyButton(item)}
</article>`;
}
