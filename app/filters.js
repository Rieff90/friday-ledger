// filters.js — search, category/store/discount filtering and sorting over the deals list.
// Pure functions: the UI (main.js) owns the DOM, this owns the logic.

import { deals, stores, categories } from './deals.js';

export const storeName = (id) => stores.find((s) => s.id === id)?.name ?? id;
export const categoryName = (id) => categories.find((c) => c.id === id)?.name ?? id;

export function discountPct(deal) {
  return Math.round(((deal.usual - deal.sale) / deal.usual) * 100);
}

export function verdict(deal) {
  const pct = discountPct(deal);
  if (pct >= 40) return { label: 'Strong', why: `${pct}% below the store's own comparison price — the deepest band on this page.` };
  if (pct >= 20) return { label: 'Solid', why: `${pct}% below the store's own comparison price.` };
  return { label: 'Modest', why: `${pct}% below the store's comparison price — real, but not the deepest cut.` };
}

const DISCOUNT_BANDS = [
  { id: 'any', label: 'Any', min: 0 },
  { id: '20', label: '20%+', min: 20 },
  { id: '30', label: '30%+', min: 30 },
  { id: '40', label: '40%+', min: 40 },
];

export const discountBands = DISCOUNT_BANDS;

export function applyFilters(state) {
  const q = (state.query ?? '').trim().toLowerCase();
  let list = deals.filter((d) => {
    if (state.category !== 'all' && d.category !== state.category) return false;
    if (state.store !== 'all' && d.store !== state.store) return false;
    const band = DISCOUNT_BANDS.find((b) => b.id === state.discount) ?? DISCOUNT_BANDS[0];
    if (discountPct(d) < band.min) return false;
    if (q) {
      const hay = `${d.product} ${d.variant} ${storeName(d.store)} ${categoryName(d.category)} ${d.note ?? ''}`.toLowerCase();
      if (!hay.includes(q)) return false;
    }
    return true;
  });
  const by = state.sort ?? 'discount';
  if (by === 'discount') list.sort((a, b) => discountPct(b) - discountPct(a) || a.sale - b.sale);
  else if (by === 'price-asc') list.sort((a, b) => a.sale - b.sale);
  else if (by === 'price-desc') list.sort((a, b) => b.sale - a.sale);
  else if (by === 'savings') list.sort((a, b) => (b.usual - b.sale) - (a.usual - a.sale));
  return list;
}

export function countsBy(field) {
  const out = { all: deals.length };
  const axis = field === 'store' ? stores : categories;
  for (const a of axis) out[a.id] = deals.filter((d) => d[field] === a.id).length;
  return out;
}
