// Number, money and time formatting shared by every view.

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

/** $18, $1,299, $47.99: cents only when the price has them. */
export function money(n) {
  const whole = Math.round(n * 100) % 100 === 0;
  return '$' + n.toLocaleString('en-US', { minimumFractionDigits: whole ? 0 : 2, maximumFractionDigits: 2 });
}

/** 0.4012 -> "40%" */
export function percent(f) {
  return Math.round(f * 100) + '%';
}

/** ISO time -> "28 Nov 17:19 UTC" */
export function utcStamp(iso) {
  const d = new Date(iso);
  const hh = String(d.getUTCHours()).padStart(2, '0');
  const mm = String(d.getUTCMinutes()).padStart(2, '0');
  return `${d.getUTCDate()} ${MONTHS[d.getUTCMonth()]} ${hh}:${mm} UTC`;
}

/** Escape text for innerHTML templates. */
export function esc(s) {
  return String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
}

/** "store.example.com" for a link label. */
export function host(url) {
  return new URL(url).hostname.replace(/^www\./, '');
}
