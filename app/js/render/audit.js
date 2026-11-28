// The audit strip under the masthead: what was checked, how, when, and how many deals hold up.

import { utcStamp } from '../format.js';
import { SOURCES } from '../data/sources.js';

export function renderAudit(el, t) {
  const reads = Object.values(SOURCES).map((s) => s.read).sort();
  const from = utcStamp(reads[0]).replace(' UTC', '');
  const to = utcStamp(reads[reads.length - 1]).slice(-9);
  el.innerHTML = `
    <div class="audit-cell"><b>${t.products}</b> deals</div>
    <div class="audit-cell"><b>${t.offers}</b> prices at <b>${t.stores}</b> stores</div>
    <div class="audit-cell"><b>${t.storePage}</b> read on store pages</div>
    <div class="audit-cell"><b>${t.multiStore}</b> cross-store</div>
    <div class="audit-cell audit-v"><i class="dot v-newlow"></i><b>${t.newlow}</b> new lows</div>
    <div class="audit-cell audit-v"><i class="dot v-strong"></i><b>${t.strong}</b> strong</div>
    <div class="audit-cell audit-v"><i class="dot v-routine"></i><b>${t.routine}</b> routine</div>
    <div class="audit-cell audit-v"><i class="dot v-inflated"></i><b>${t.inflated}</b> inflated</div>
    <div class="audit-cell audit-flag">⚑ <b>${t.padded}</b> padded usual prices</div>
    <div class="audit-cell audit-time">checked ${from}–${to}</div>`;
}
