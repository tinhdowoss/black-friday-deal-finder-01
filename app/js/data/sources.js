// Where each price was read, and when (UTC). A deal's offers cite the deals list; an offer flagged 's' in
// deals.js was also read on the store's own product page.

export const SOURCES = {
  list: {
    name: 'CNN Underscored, Black Friday deals list',
    short: 'CNN Underscored list',
    url: 'https://www.cnn.com/cnn-underscored/deals/best-black-friday-deals-2026-11-28',
    updated: '2026-11-28T17:15:00Z',
    read: '2026-11-28T17:19:00Z',
  },
  second: {
    name: 'Yahoo Shopping, Black Friday live deals',
    short: 'Yahoo Shopping',
    url: 'https://shopping.yahoo.com/deals/breaking-news/live/the-best-black-friday-deals-skip-the-fake-markdowns-and-shop-these-actually-good-sales-from-apple-dyson-ugg-and-more-125539217.html',
    updated: '2026-11-28T17:17:00Z',
    read: '2026-11-28T17:20:00Z',
  },
  tech: {
    name: 'The Shortcut, Black Friday tech and gaming deals, store by store',
    short: 'The Shortcut list',
    url: 'https://www.theshortcut.com/p/black-friday-deals',
    updated: '2026-11-27T21:19:00Z',
    read: '2026-11-28T17:35:00Z',
  },
  store: {
    name: "Store's own product page",
    short: 'store page',
    read: '2026-11-28T17:22:00Z',
  },
};

// Products the second list also priced, with what it said (used as cross-check evidence).
export const CROSS_CHECKS = {
  'airpods-pro-3': '$149 at Amazon, "matches the lowest"; The Shortcut also lists $149 at Best Buy, Walmart and Target',
  'macbook-air-m5': '$999 at Amazon',
  'hoka-bondi-9-m': '$140 at Hoka',
  'dewalt-atomic-dcd794': '$99 at The Home Depot, "$50 off"',
};
