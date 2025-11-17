export function clearFilters() {
  applyStateMutation(s => { s.filters = {}; }, 'clear_filters', {}, 'Cleared all filters');
}
import { UIState, Product, AgentAction } from './models';
import { v4 as uuid } from 'uuid';

const img = (q: string) => `https://source.unsplash.com/featured/300x200?${encodeURIComponent(q)}`;
const sampleProducts: Product[] = [
  { id: 'p1', name: 'Wireless Headphones Alpha', price: 45, category: 'audio', stock: 15, tags: ['wireless','headphones'], image: img('wireless headphones') },
  { id: 'p2', name: 'Over-Ear Headphones Beta', price: 40, category: 'audio', stock: 20, tags: ['headphones'], image: img('over ear headphones') },
  { id: 'p3', name: 'Gaming Mouse', price: 60, category: 'peripherals', stock: 10, tags: ['gaming'], image: img('gaming mouse') },
  { id: 'p4', name: 'Mechanical Keyboard', price: 80, category: 'peripherals', stock: 5, tags: ['gaming','keyboard'], image: img('mechanical keyboard') },
  { id: 'p5', name: 'Wireless Earbuds Delta', price: 55, category: 'audio', stock: 25, tags: ['wireless','earbuds'], image: img('wireless earbuds') },
  { id: 'p6', name: 'Bluetooth Speaker', price: 35, category: 'audio', stock: 18, tags: ['wireless','speaker'], image: img('bluetooth speaker') },
  { id: 'p7', name: 'Smart Watch', price: 120, category: 'wearables', stock: 12, tags: ['smart','wearable'], image: img('smart watch') },
  { id: 'p8', name: 'USB-C Charger', price: 25, category: 'accessories', stock: 30, tags: ['charger','usb-c'], image: img('usb-c charger') },
  { id: 'p9', name: 'Laptop Stand', price: 28, category: 'accessories', stock: 22, tags: ['stand','laptop'], image: img('laptop stand') },
  { id: 'p10', name: 'Noise Cancelling Headphones', price: 95, category: 'audio', stock: 8, tags: ['headphones','noise cancelling'], image: img('noise cancelling headphones') },
  { id: 'p11', name: 'Fitness Tracker', price: 65, category: 'wearables', stock: 16, tags: ['fitness','wearable'], image: img('fitness tracker') },
  { id: 'p12', name: 'Portable SSD 1TB', price: 110, category: 'storage', stock: 14, tags: ['storage','ssd'], image: img('portable ssd') },
  { id: 'p13', name: '4K Monitor', price: 250, category: 'display', stock: 6, tags: ['monitor','4k'], image: img('4k monitor') },
  { id: 'p14', name: 'Wireless Charging Pad', price: 30, category: 'accessories', stock: 20, tags: ['wireless','charger'], image: img('wireless charging pad') },
  { id: 'p15', name: 'Ergonomic Mouse', price: 48, category: 'peripherals', stock: 13, tags: ['ergonomic','mouse'], image: img('ergonomic mouse') }
];

let state: UIState = {
  catalog: sampleProducts,
  cart: [],
  filters: {},
  recommendations: [],
  user: { id: 'demo-user' },
  lastActions: []
};

export function getState(): UIState { return state; }

function pushAction(action: AgentAction) { state.lastActions = [action, ...state.lastActions].slice(0, 10); }

export function applyStateMutation(mutator: (draft: UIState) => void, type: string, payload: any, explanation?: string) {
  const before = JSON.stringify(state);
  const draft: UIState = JSON.parse(before);
  mutator(draft);
  state = draft;
  const action: AgentAction = { id: uuid(), type, payload, timestamp: new Date().toISOString(), explanation };
  pushAction(action);
  return action;
}

export function filterCatalog(filters: Partial<UIState['filters']>) { applyStateMutation(s => { s.filters = { ...s.filters, ...filters }; }, 'set_filter', filters, 'Updated filters'); }
export function addToCart(productIds: string[], quantity?: number) {
  applyStateMutation(s => {
    for (const pid of productIds) {
      const existing = s.cart.find(c => c.productId === pid);
      if (existing) {
        existing.quantity += quantity ?? 1;
      } else {
        s.cart.push({ productId: pid, quantity: quantity ?? 1 });
      }
    }
  }, 'add_to_cart', { productIds, quantity }, `Added products to cart${quantity ? ' (qty: ' + quantity + ')' : ''}`);
}
export function removeFromCart(productId: string) { applyStateMutation(s => { s.cart = s.cart.filter(c => c.productId !== productId); }, 'remove_from_cart', { productId }, 'Removed product from cart'); }

export function emptyCart() {
  applyStateMutation(s => { s.cart = []; }, 'empty_cart', {}, 'Emptied the cart');
}

export function recomputeRecommendations(targetTags?: string[]) { applyStateMutation(s => { const inCart = new Set(s.cart.map(c => c.productId)); s.recommendations = s.catalog.filter(p => !inCart.has(p.id) && (!targetTags || targetTags.some(t => p.tags.includes(t)))).slice(0,5); }, 'recommend', { tags: targetTags }, 'Updated recommendations'); }
