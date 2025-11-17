# E-Commerce Agent Demo

An interactive prototype combining a TypeScript/Express backend with a React + Vite frontend. The agent interprets natural language commands to manipulate a mock catalog, cart, filters, and recommendations.

## Features
- Natural language add/remove products (name-based matching, supports quantities: `add 3 noise cancelling headphones`).
- Empty cart command (`remove everything from the cart`).
- Clear filters (`clear filters`).
- Expanded product catalog with multiple categories.
- Scrollable catalog panel; compact cards.
- Real-time updates via WebSocket fallback to REST.

## Tech Stack
- Backend: Node.js, TypeScript, Express, WebSocket (ws), uuid, cors.
- Frontend: React 18, TypeScript, Vite.

## Running
Open two terminals:
```powershell
# Backend
Push-Location "c:\Users\Prathiphala\Documents\AI-Batch2(Assignment)\backend"; npm install; npm run dev; Pop-Location

# Frontend
Push-Location "c:\Users\Prathiphala\Documents\AI-Batch2(Assignment)\frontend"; npm install; npm run dev; Pop-Location
```
Frontend dev server (default Vite port 5173) will consume backend at `http://localhost:3000`.

## Natural Language Examples
```
add gaming mouse
add 2 noise cancelling headphones
remove wireless earbuds
everything wireless? (triggers recommendations)
remove everything from the cart
clear filters
```

## Repository Structure
```
backend/
  src/
    agent/Agent.ts
    actions/tools.ts
    state/models.ts
    state/store.ts
    index.ts
frontend/
  src/
    App.tsx
    components/StatePanels.tsx
    components/types.ts
    app.css
```

## Git Setup
Already initialized locally. To create a remote:
```powershell
# Replace YOUR_USER and REPO_NAME accordingly
git remote add origin https://github.com/YOUR_USER/REPO_NAME.git
git branch -M main
git push -u origin main
```
If using GitHub CLI and authenticated:
```powershell
gh repo create YOUR_USER/REPO_NAME --public --source . --remote origin --push
```

## Next Ideas
- Multi-item removal ("remove gaming mouse and bluetooth speaker").
- More robust recommendation logic (based on tags + cart history).
- Basic tests and linting.

---
Generated README for project overview.
