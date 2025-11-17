export interface Product { id: string; name: string; price: number; category: string; stock: number; tags: string[]; image?: string; }
export interface CartItem { productId: string; quantity: number; }
export interface Filters { category?: string; maxPrice?: number; search?: string; tags?: string[]; }
export interface AgentAction { id: string; type: string; payload: any; timestamp: string; explanation?: string; }
export interface ConversationTurn { turn: number; role: 'user'|'agent'; text: string; referencedState?: Partial<UIState>; actions?: AgentAction[]; }
export interface UIState {
  catalog: Product[];
  cart: CartItem[];
  filters: Filters;
  recommendations: Product[];
  user: { id: string; segment?: string };
  lastActions: AgentAction[];
}
