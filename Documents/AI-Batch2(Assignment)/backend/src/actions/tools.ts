import { getState, filterCatalog, addToCart, removeFromCart, recomputeRecommendations, emptyCart, clearFilters } from '../state/store';

export type ActionName = 'add_to_cart'|'remove_from_cart'|'set_filter'|'recommend'|'empty_cart'|'clear_filters';

interface ActionTool { name: ActionName; execute(payload: any): string | null; }

const tools: Record<ActionName, ActionTool> = {
  set_filter: { name: 'set_filter', execute: (payload) => { filterCatalog(payload); return null; } },
  add_to_cart: { name: 'add_to_cart', execute: (payload) => {
    const ids: string[] = payload.productIds || [];
    const quantity: number | undefined = payload.quantity;
    if (!Array.isArray(ids) || ids.length === 0) return 'No productIds provided';
    addToCart(ids, quantity);
    return null;
  } },
  remove_from_cart: { name: 'remove_from_cart', execute: (payload) => { const id = payload.productId; if (!id) return 'productId required'; removeFromCart(id); return null; } },
  recommend: { name: 'recommend', execute: (payload) => { recomputeRecommendations(payload.tags); return null; } },
  empty_cart: { name: 'empty_cart', execute: (_payload) => { emptyCart(); return null; } },
  clear_filters: { name: 'clear_filters', execute: (_payload) => { clearFilters(); return null; } }
};

export function runTool(name: ActionName, payload: any) { if (!tools[name]) return { error: 'Unknown tool' }; const err = tools[name].execute(payload); return err ? { error: err } : { ok: true, state: getState() }; }
