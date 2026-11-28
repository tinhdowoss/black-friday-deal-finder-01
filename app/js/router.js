// Keeps the finder's state in the address hash (#q=sonos&store=Amazon&min=30&sort=real&id=...), so any view
// can be bookmarked, shared or reopened.

const KEYS = ['q', 'cat', 'store', 'min', 'verdict', 'sort', 'id'];

export function readState() {
  const params = new URLSearchParams(location.hash.replace(/^#\/?/, ''));
  const state = { q: '', cat: '', store: '', min: 0, verdict: '', sort: 'score', id: '' };
  for (const k of KEYS) if (params.has(k)) state[k] = params.get(k);
  state.min = Number(state.min) || 0;
  return state;
}

export function writeState(state) {
  const params = new URLSearchParams();
  for (const k of KEYS) {
    const v = state[k];
    if (v && !(k === 'sort' && v === 'score')) params.set(k, v);
  }
  const hash = '#' + params.toString();
  if (hash !== location.hash) history.replaceState(null, '', hash === '#' ? location.pathname : hash);
}
