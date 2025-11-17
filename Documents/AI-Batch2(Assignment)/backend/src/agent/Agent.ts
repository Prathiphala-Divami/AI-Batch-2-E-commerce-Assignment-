import { getState } from '../state/store';
import { runTool, ActionName } from '../actions/tools';

interface ParsedIntent { action: ActionName; payload: any; }

function matchProductsByPhrase(phrase: string): string[] {
  const catalog = getState().catalog;
  const cleaned = phrase.toLowerCase().trim();
  if (!cleaned) return [];
  const words = cleaned.split(/\s+/).filter(Boolean);
  // Exact matches first
  const exact = catalog.filter(p => p.name.toLowerCase() === cleaned);
  if (exact.length) return exact.map(p => p.id);
  // Score by word overlap
  const scored: { id: string; score: number }[] = [];
  for (const p of catalog) {
    const prodWords = p.name.toLowerCase().split(/\s+/);
    const overlap = words.filter(w => prodWords.includes(w)).length;
    if (overlap > 0) {
      const score = overlap / prodWords.length; // normalize by product length
      scored.push({ id: p.id, score });
    } else if (p.name.toLowerCase().includes(cleaned)) {
      // substring fallback minimal score
      scored.push({ id: p.id, score: 0.1 });
    }
  }
  scored.sort((a,b) => b.score - a.score);
  // Threshold: take top items with score >= 0.3 or the top one if all below threshold
  if (!scored.length) return [];
  const topScore = scored[0].score;
  const chosen = scored.filter(s => s.score >= Math.max(0.3, topScore - 0.05)).map(s => s.id);
  return chosen.length ? chosen : [scored[0].id];
}

function parseIntent(text: string): ParsedIntent | null {
  const lower = text.toLowerCase();
  // Empty cart intent
  if (lower.match(/(remove|clear|empty).*(cart|everything)/)) {
    return { action: 'empty_cart', payload: {} };
  }
  // Clear filters intent
  if (lower.match(/(remove|clear|reset).*(filter)/)) {
    return { action: 'clear_filters', payload: {} };
  }
  // Add with quantity pattern: add 3 gaming mouse
  const qtyPattern = /add\s+(\d+)\s+([a-z0-9 ]+)/;
  const addQtyMatch = lower.match(qtyPattern);
  if (addQtyMatch) {
    const qty = parseInt(addQtyMatch[1], 10);
    const phrase = addQtyMatch[2].trim();
    const ids = matchProductsByPhrase(phrase);
    if (ids.length) return { action: 'add_to_cart', payload: { productIds: [ids[0]], quantity: qty } };
  }
  // Generic add pattern
  if (lower.includes('add')) {
    // Extract portion after 'add'
    const afterAdd = lower.split('add').slice(1).join('add').trim();
    // Split by conjunctions ' and ', commas
    const parts = afterAdd.split(/\b(?:and|,|&|plus)\b/).map(p => p.trim()).filter(Boolean);
    const collected: string[] = [];
    for (const part of parts) {
      if (!part || /^\d+$/.test(part)) continue; // skip empty or pure numbers
      const ids = matchProductsByPhrase(part);
      for (const id of ids) if (!collected.includes(id)) collected.push(id);
    }
    if (collected.length) return { action: 'add_to_cart', payload: { productIds: collected } };
    return null; // no match, do not fallback to p1
  }
  // Name-based remove pattern
  if (lower.includes('remove')) {
    const afterRemove = lower.split('remove').slice(1).join('remove').trim();
    const phrase = afterRemove.replace(/from cart|please|the |item(s)?|product(s)?/g,'').trim();
    if (phrase) {
      const ids = matchProductsByPhrase(phrase);
      if (ids.length) return { action: 'remove_from_cart', payload: { productId: ids[0] } };
    }
    return null; // do not default to p2
  }
  if (lower.includes('wireless')) { return { action: 'recommend', payload: { tags: ['wireless'] } }; }
  if (lower.includes('show') || lower.includes('under')) { const priceMatch = lower.match(/under (\d+)/); const maxPrice = priceMatch ? parseInt(priceMatch[1],10) : undefined; return { action: 'set_filter', payload: { category: 'audio', maxPrice, search: 'headphones' } }; }
  return null;
}

export class Agent { handleMessage(text: string) { const intent = parseIntent(text); if (!intent) { return { reply: 'Sorry, I did not understand.', state: getState() }; } const result = runTool(intent.action, intent.payload); if ('error' in result) { return { reply: `Action failed: ${result.error}`, state: getState() }; } return { reply: `Executed ${intent.action}.`, state: result.state }; } }
