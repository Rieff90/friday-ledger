// main.js — the site's UI: builds the toolbar (search, category/store/discount filters,
// sort), renders the deal cards, the cross-store rows and the per-deal evidence drawer.
// One hash route: #deal/<id> opens a single deal with everything the brief asks for.

import { deals, stores, categories, CHECKED_ON } from './deals.js';
import { storeName, categoryName, discountPct, verdict, applyFilters, discountBands, countsBy } from './filters.js';

const state = {
  query: '', category: 'all', store: 'all', discount: 'any', sort: 'discount',
};

const money = (n) => n.toLocaleString('en-US', { style: 'currency', currency: 'USD', minimumFractionDigits: 2 });

function el(tag, attrs, ...children) {
  const node = document.createElement(tag);
  for (const [k, v] of Object.entries(attrs ?? {})) {
    if (k === 'class') node.className = v;
    else if (k.startsWith('on')) node.addEventListener(k.slice(2), v);
    else node.setAttribute(k, v);
  }
  for (const c of children) {
    if (c == null) continue;
    node.append(c.nodeType ? c : document.createTextNode(String(c)));
  }
  return node;
}

function verdictBadge(deal) {
  const v = verdict(deal);
  const cls = v.label === 'Strong' ? 'badge strong' : v.label === 'Solid' ? 'badge solid' : 'badge modest';
  return el('span', { class: cls, title: v.why }, v.label);
}

function crossStoreRows(deal) {
  if (!deal.alsoAt?.length) return [];
  return deal.alsoAt.map((alt) =>
    el('div', { class: 'cross' },
      el('span', { class: 'cross-store' }, 'Cross-check: ', el('strong', null, storeName(alt.store)), ` ${money(alt.price)}`),
      el('a', { class: 'cross-link', href: alt.url, target: '_blank', rel: 'noopener' }, 'open at store'),
      el('span', { class: 'cross-src' }, `· price read via ${alt.source}`),
    ),
  );
}

function dealCard(deal) {
  const pct = discountPct(deal);
  return el('article', { class: 'card', id: `deal-${deal.id}` },
    el('a', { class: 'card-head', href: `#deal/${deal.id}` },
      el('div', { class: 'card-top' },
        el('span', { class: 'store-tag' }, storeName(deal.store)),
        el('span', { class: 'cat-tag' }, categoryName(deal.category)),
        verdictBadge(deal),
      ),
      el('h3', { class: 'card-title' }, deal.product, deal.variant ? el('span', { class: 'variant' }, ` — ${deal.variant}`) : null),
    ),
    el('div', { class: 'prices' },
      el('span', { class: 'sale' }, money(deal.sale)),
      el('s', { class: 'usual' }, money(deal.usual)),
      el('span', { class: 'save' }, `−${money(deal.usual - deal.sale)} · ${pct}%`),
    ),
    el('div', { class: 'evidence' },
      el('span', { class: 'checked' }, `Checked ${deal.readAt}`),
      el('span', { class: 'dot' }, '·'),
      el('a', { class: 'src', href: deal.url, target: '_blank', rel: 'noopener' }, 'view at store'),
    ),
    ...crossStoreRows(deal),
    deal.note ? el('p', { class: 'note' }, deal.note) : null,
  );
}

function detailPage(deal) {
  const v = verdict(deal);
  const pct = discountPct(deal);
  return el('section', { class: 'detail' },
    el('a', { class: 'back', href: '#' }, '← all deals'),
    el('div', { class: 'card-top' },
      el('span', { class: 'store-tag' }, storeName(deal.store)),
      el('span', { class: 'cat-tag' }, categoryName(deal.category)),
      verdictBadge(deal),
    ),
    el('h2', { class: 'detail-title' }, deal.product, deal.variant ? el('span', { class: 'variant' }, ` — ${deal.variant}`) : null),
    el('div', { class: 'prices' },
      el('span', { class: 'sale' }, money(deal.sale)),
      el('s', { class: 'usual' }, money(deal.usual)),
      el('span', { class: 'save' }, `−${money(deal.usual - deal.sale)} · ${pct}%`),
    ),
    el('p', { class: 'verdict-why' }, v.why, ' Usual price is the store\'s own comparison price, not a price history.'),
    el('div', { class: 'evidence' },
      el('span', { class: 'checked' }, `Checked ${deal.readAt}`),
      el('span', { class: 'dot' }, '·'),
      el('a', { class: 'src', href: deal.url, target: '_blank', rel: 'noopener' }, 'view at store'),
      el('span', { class: 'dot' }, '·'),
      el('span', { class: 'cross-src' }, `price read from ${deal.source}`),
    ),
    ...crossStoreRows(deal),
    deal.note ? el('p', { class: 'note' }, deal.note) : null,
    el('a', { class: 'go', href: deal.url, target: '_blank', rel: 'noopener' }, `Open at ${storeName(deal.store)} →`),
  );
}

function optionGroup(axis, field, labelAll) {
  const counts = countsBy(field);
  const frag = document.createDocumentFragment();
  frag.append(el('option', { value: 'all' }, `${labelAll} (${counts.all})`));
  for (const a of axis) frag.append(el('option', { value: a.id }, `${a.name} (${counts[a.id]})`));
  return frag;
}

function buildToolbar() {
  const search = el('input', { type: 'search', id: 'q', placeholder: 'Search product, store or note…', value: state.query,
    oninput: (e) => { state.query = e.target.value; render(); } });
  const cat = el('select', { id: 'f-cat', onchange: (e) => { state.category = e.target.value; render(); } });
  cat.append(optionGroup(categories, 'category', 'All categories'));
  const sto = el('select', { id: 'f-store', onchange: (e) => { state.store = e.target.value; render(); } });
  sto.append(optionGroup(stores, 'store', 'All stores'));
  const dis = el('select', { id: 'f-disc', onchange: (e) => { state.discount = e.target.value; render(); } });
  for (const b of discountBands) dis.append(el('option', { value: b.id }, b.label));
  const sort = el('select', { id: 'f-sort', onchange: (e) => { state.sort = e.target.value; render(); } });
  for (const s of [['discount', 'Biggest discount'], ['savings', 'Biggest saving $'], ['price-asc', 'Price: low → high'], ['price-desc', 'Price: high → low']]) {
    sort.append(el('option', { value: s[0] }, s[1]));
  }
  return el('form', { class: 'toolbar', onsubmit: (e) => e.preventDefault() },
    el('label', { class: 'field grow' }, el('span', { class: 'lab' }, 'Search'), search),
    el('label', { class: 'field' }, el('span', { class: 'lab' }, 'Category'), cat),
    el('label', { class: 'field' }, el('span', { class: 'lab' }, 'Store'), sto),
    el('label', { class: 'field' }, el('span', { class: 'lab' }, 'Discount'), dis),
    el('label', { class: 'field' }, el('span', { class: 'lab' }, 'Sort'), sort),
  );
}

function statsBar(shown) {
  const strong = shown.filter((d) => discountPct(d) >= 40).length;
  const cross = deals.filter((d) => d.alsoAt?.length).length;
  return el('div', { class: 'stats' },
    el('strong', null, String(shown.length)),
    ` of ${deals.length} checked deals shown · ${strong} at 40%+ off the store's comparison price · ${cross} cross-store comparisons`,
    el('span', { class: 'stats-date' }, `All prices checked ${CHECKED_ON}`),
  );
}

function render() {
  const app = document.getElementById('app');
  const route = location.hash.match(/^#deal\/(.+)$/);
  app.replaceChildren();
  if (route) {
    const deal = deals.find((d) => d.id === route[1]);
    if (deal) { app.append(detailPage(deal)); return; }
  }
  const list = applyFilters(state);
  app.append(buildToolbar(), statsBar(list));
  if (!list.length) {
    app.append(el('p', { class: 'empty' }, 'No deals match these filters — loosen one and try again.'));
    return;
  }
  const grid = el('div', { class: 'grid' });
  for (const d of list) grid.append(dealCard(d));
  app.append(grid);
}

addEventListener('hashchange', render);
render();
