# State-Aware UI E-Commerce Agent Architecture

## 1. Goals
- Provide an intelligent assistant that can both READ (introspect) and WRITE (manipulate) UI state.
- Maintain consistent, observable application state across multi-turn conversations (>=3 turns) influencing catalog filters, cart contents, recommendations, and checkout readiness.
- Enable explainability: every agent action references prior state deltas.

## 2. High-Level Components
1. Frontend (React + TypeScript + Vite)
   - Global state via a lightweight store (Zustand or Redux Toolkit) or React Context.
   - UI Panels: Catalog, Product Detail, Cart, Recommendations, Conversation Pane.
   - Agent Bridge: WebSocket + REST for actions/introspection.
2. Backend (Node + Express + WebSocket + TypeScript)
   - Agent Orchestrator: Receives user utterances, current UI state snapshot, decides actions.
   - State Store (Authoritative): Canonical source-of-truth for products, cart, filters, user profile.
   - Action Processor: Validates requested UI manipulations before broadcasting.
   - Introspection API: GET /state returns structured JSON of current UI model.
   - Conversation Memory: Maintains turn history for context & reasoning.
3. Agent Core (Within Backend)
   - Pipeline: (Parse) -> (Intent Classify) -> (State Query) -> (Policy Decide) -> (Action Emit) -> (Explain Delta)
   - Policies: Business rules (e.g., max cart items, discount logic)
   - Tool Interface: Unified abstraction for actions like `add_to_cart`, `set_filter`, `show_recommendations`.
4. Persistence Layer (Optional MVP: in-memory; later: database)
   - Catalog seeded from JSON file.
   - Cart & session ephemeral per userId.
5. Communication Layer
   - WebSocket: Push state diffs & agent explanations to frontend.
   - REST: Synchronous queries (state, invoke action).

## 3. Data Model (Simplified)
```ts
interface Product { id: string; name: string; price: number; category: string; stock: number; tags: string[]; }
interface CartItem { productId: string; quantity: number; }
interface UIState {
  catalog: Product[];
  cart: CartItem[];
  filters: { category?: string; maxPrice?: number; search?: string; tags?: string[] };
  recommendations: Product[];
  user: { id: string; segment?: string };
  lastActions: AgentAction[];
}
interface AgentAction { id: string; type: string; payload: any; timestamp: string; explanation?: string; }
interface ConversationTurn { turn: number; role: 'user'|'agent'; text: string; referencedState?: Partial<UIState>; actions?: AgentAction[]; }
```

## 4. State Flow
1. User sends message -> backend receives via WebSocket or POST /message.
2. Backend snapshots current `UIState`.
3. Agent Core interprets intent and decides actions.
4. Actions validated by Action Processor -> applied to State Store -> new state diff computed.
5. Diff + explanation broadcast to frontend -> frontend store updates -> UI re-renders.
6. Conversation memory updated with references to changed keys.

## 5. Introspection Strategy
- Backend keeps authoritative state; frontend is a projection.
- GET /state returns full snapshot; WebSocket pushes incremental diffs `{ changed: { cart, filters } }`.
- Each action annotated with pre/post values for traceability.

## 6. Action Abstraction
Uniform interface:
```ts
type ActionName = 'add_to_cart'|'remove_from_cart'|'set_filter'|'clear_filters'|'recommend'|'checkout_preview';
interface ActionTool {
  name: ActionName;
  validate(state: UIState, payload: any): string[]; // errors
  execute(state: UIState, payload: any): UIState; // returns mutated (immutably) state
  explain(before: UIState, after: UIState, payload: any): string;
}
```
Allows easy extension (e.g., apply coupon, adjust quantity).

## 7. Conversation + Multi-Turn Example
Turn 1 (User): "Show me budget headphones under $50"
- Intent: set_filter (category: 'audio', maxPrice: 50, search: 'headphones')
- Result: UI filters updated; catalog panel shows filtered list.
Turn 2 (User): "Add the first two to my cart"
- Intent: add_to_cart (productIds: [p1, p2])
- Result: Cart updates; recommendations recalculated.
Turn 3 (User): "Any wireless alternatives?"
- Intent: recommend (tags: ['wireless'])
- Result: Recommendations panel populated with wireless matches not already in cart.
Turn 4 (User): "Replace the second item with that wireless one"
- Intent: remove_from_cart (productId: p2) + add_to_cart (productId: pwireless)
- State diff shows cart replacement; explanation traces reasoning.

## 8. Error & Validation
- Validation errors returned with action rejection & explanation; no state mutation.
- Global guard: stock availability; quantity boundaries; duplicate prevention.

## 9. Observability & Logging
- Each action log: {actionId, beforeHash, afterHash, deltaKeys, durationMs}.
- Conversation turns persisted for replay/debug.

## 10. Security Considerations
- User/session scoping: separate state per session key.
- Input sanitization: filter search strings; restrict categories.
- Rate limiting messages per minute.

## 11. Extensibility
- Add a Recommendation Engine module using simple collaborative filtering or tag overlap initially.
- Swap state store to Redis or Postgres later without changing ActionTool interface.

## 12. Technology Choices
- Backend: Node.js + TypeScript (Express for REST, ws for WebSocket)
- Frontend: React + TypeScript (Vite) with a state store.
- Optional: Zustand (simpler) vs Redux Toolkit (more opinionated). For this agent, Zustand is lightweight and fine.

## 13. Deployment
- Containerize backend + static frontend build.
- WebSocket sticky sessions (if scaling horizontally) via load balancer.

## 14. Testing Strategy
- Unit: ActionTools (validate/execute/explain).
- Integration: Conversation pipeline (mock intents + state diffs).
- Frontend: State store reducers & rendering under simulated diffs.

## 15. Minimal MVP Scope
- In-memory catalog (10 sample products JSON)
- 6 ActionTools implemented.
- Basic recommendation (filter not-in-cart + tag match)
- Console logging for actions.
- Multi-turn demo script.

## 16. Next Steps
1. Implement State Store & ActionTool base.
2. Wire endpoints & WebSocket broadcast.
3. Frontend subscribe & render panels.
4. Add multi-turn test script.

---
End of architecture draft.
