import React from 'react';
import { UIState } from './types';

export const CatalogPanel: React.FC<{ state: UIState }> = ({ state }) => {
  const products = state.catalog.filter(p => {
    const f = state.filters;
    if (f.category && p.category !== f.category) return false;
    if (typeof f.maxPrice === 'number' && p.price > f.maxPrice) return false;
    if (f.search && !p.name.toLowerCase().includes(f.search.toLowerCase())) return false;
    if (f.tags && !f.tags.every(t => p.tags.includes(t))) return false;
    return true;
  });
  return (
    <div className="panel"><h3>Catalog</h3>
      <div className="grid catalog-grid compact catalog-scrollable">
        {products.map(p => (
          <div key={p.id} className="card fade-in no-image">
            <div className="card-body small">
              <h4>{p.name}</h4>
              <p className="price">${p.price}</p>
              <p className="tags">{p.tags.join(', ')}</p>
            </div>
          </div>
        ))}
        {products.length === 0 && <p className="empty">No products match filters.</p>}
      </div>
    </div>
  );
};

export const CartPanel: React.FC<{ state: UIState }> = ({ state }) => (
  <div className="panel"><h3>Cart</h3><ul>{state.cart.map(c => {
    const product = state.catalog.find(p => p.id === c.productId);
    return <li key={c.productId}>{product?.name} x {c.quantity}</li>;
  })}</ul></div>
);

export const RecommendationsPanel: React.FC<{ state: UIState }> = ({ state }) => (
  <div className="panel"><h3>Recommendations</h3><ul>{state.recommendations.map(r => <li key={r.id}>{r.name}</li>)}</ul></div>
);

export const FiltersPanel: React.FC<{ state: UIState }> = ({ state }) => (
  <div className="panel"><h3>Filters</h3><pre>{JSON.stringify(state.filters, null, 2)}</pre></div>
);
