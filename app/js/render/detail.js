// The detail panel: one product's verdict, its tide gauge (sale price against the fair and printed usual prices),
// the evidence, and every store's price side by side with links, conditions, check times and sources.

import { esc, money, percent, utcStamp, host } from '../format.js';
import { SOURCES } from '../data/sources.js';

function gauge(p) {
  const top = Math.max(...p.offers.map((o) => o.was));
  const at = (n) => (100 * n) / top;
  const fair = p.verdict.fair;
  return `<div class="gauge" aria-hidden="true">
    <div class="g-fill" style="width:${at(p.best.now)}%"></div>
    <div class="g-mark g-fair" style="left:${at(fair)}%"><span>fair usual ${money(fair)}</span></div>
    ${top > fair ? `<div class="g-mark g-top" style="left:100%"><span>printed ${money(top)}</span></div>` : ''}
    <div class="g-now" style="left:${at(p.best.now)}%"><span>${money(p.best.now)}</span></div>
  </div>`;
}

function offerRow(o, p) {
  const flag = { s: 'read on store page', n: 'store page: no usual price shown', f: 'from price', c: 'code / in cart' }[o.check] || '';
  return `<tr${o === p.best ? ' class="best"' : ''}>
    <td><b>${esc(o.store)}</b>${o === p.best ? '<em>lowest</em>' : ''}<small>${esc(host(o.url))}</small></td>
    <td class="num"><b>${money(o.now)}</b><s>${money(o.was)}</s></td>
    <td class="num">-${percent(o.pct)}</td>
    <td><small>${utcStamp(o.checkedAt)}<br>${esc(flag || o.source)}</small></td>
    <td><a class="go" href="${esc(o.url)}" target="_blank" rel="noopener">Buy ↗</a></td>
  </tr>`;
}

/** One line per deals list this product's prices came from, with its update and read times. */
function sourceLines(p) {
  const used = new Set(p.offers.map((o) => (o.check === 'k' ? 'tech' : 'list')));
  return [...used].map((k) => {
    const s = SOURCES[k];
    return `<p class="p-src">Source: <a href="${s.url}" target="_blank" rel="noopener">${esc(s.name)}</a>, updated ${utcStamp(s.updated)}, read ${utcStamp(s.read)}.</p>`;
  }).join('');
}

export function renderDetail(el, p) {
  if (!p) {
    el.innerHTML = '';
    return;
  }
  const v = p.verdict;
  el.innerHTML = `
    <button class="close" data-close aria-label="Close">×</button>
    <p class="p-cat">${esc(p.cat)}</p>
    <h2>${esc(p.name)}</h2>
    <div class="p-verdict v-${v.key}"><span class="badge">${v.short}</span><b>${v.score}</b><small>tide score</small><span class="p-label">${v.label}</span></div>
    <div class="p-price"><b>${money(p.best.now)}</b> <s>${money(p.best.was)}</s> <span>-${percent(p.best.pct)} at ${esc(p.best.store)}</span></div>
    ${gauge(p)}
    <h4>Why this verdict</h4>
    <p class="p-why">${esc(p.note)}</p>
    <p class="p-calc">${esc(v.why)}</p>
    ${v.warnings.map((w) => `<p class="warn">⚑ ${esc(w)}; the fair usual price is ${money(v.fair)}.</p>`).join('')}
    ${p.cross ? `<p class="p-cross">Cross-check, ${esc(SOURCES.second.short)} (${utcStamp(SOURCES.second.read)}): ${esc(p.cross)}</p>` : ''}
    ${p.cond ? `<p class="p-cond"><b>Condition:</b> ${esc(p.cond)}</p>` : ''}
    <h4>Compare ${p.offers.length} store${p.offers.length > 1 ? 's' : ''}</h4>
    <table class="offers"><tbody>${p.offers.map((o) => offerRow(o, p)).join('')}</tbody></table>
    ${sourceLines(p)}
    <a class="buy" href="${esc(p.best.url)}" target="_blank" rel="noopener">Go to ${esc(p.best.store)} · ${money(p.best.now)} ↗</a>`;
}
