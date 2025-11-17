import React, { useEffect, useState } from 'react';
import { UIState, AgentAction } from './components/types';
import { CatalogPanel, CartPanel, RecommendationsPanel, FiltersPanel } from './components/StatePanels';

interface ConversationEntry { role: 'user' | 'agent'; text: string; }

const initialState: UIState = { catalog: [], cart: [], filters: {}, recommendations: [], user: { id: 'loading' }, lastActions: [] };

export default function App() {
  const [wsStatus, setWsStatus] = useState('connecting');
  const [state, setState] = useState<UIState>(initialState);
  const [conversation, setConversation] = useState<ConversationEntry[]>([]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  // Images removed per request

  useEffect(() => {
    // Initial state fetch fallback before WS connects
    fetch('http://localhost:3000/state')
      .then(r => r.json())
      .then(s => { setState(s); setLoading(false); })
      .catch(err => { console.error('Initial state fetch failed', err); setError('Could not load initial state'); setLoading(false); });

    const ws = new WebSocket('ws://localhost:3000');
    ws.onopen = () => {
      console.log('[WS] open');
      setWsStatus('connected');
    };
    ws.onmessage = ev => {
      try {
        const msg = JSON.parse(ev.data);
        if (msg.type === 'state_init') setState(msg.payload);
        if (msg.type === 'agent_reply') {
          setState(msg.payload.state);
          setConversation((c: ConversationEntry[]) => [...c, { role: 'agent', text: msg.payload.reply }]);
        }
      } catch (e) {
        console.error('[WS] message parse error', e);
      }
    };
    ws.onerror = e => {
      console.error('[WS] error', e);
    };
    ws.onclose = () => {
      console.warn('[WS] closed'); setWsStatus('closed'); setError('Realtime connection closed');
      // Fallback refresh
      fetch('http://localhost:3000/state')
        .then(r => r.json())
        .then(s => { setState(s); })
        .catch(err => console.error('Fallback state fetch failed', err));
    };
    return () => ws.close();
  }, []);

  function sendMessage() {
    const text = input.trim(); if (!text) return;
    setConversation((c: ConversationEntry[]) => [...c, { role: 'user', text }]);
    fetch('http://localhost:3000/message', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ text }) })
      .then(r => r.json())
      .then(resp => { console.log('Message response', resp); if (resp.state) setState(resp.state); setError(null); })
      .catch(err => { console.error('Message send failed', err); setError('Message failed'); });
    setInput('');
  }

  // Suggestions restored (excluding direct p1/p2 ID references)
  const suggestions: string[] = [
    'show budget headphones under 50',
    'add gaming mouse',
    'add 2 noise cancelling headphones',
    'clear filters',
    'remove wireless earbuds',
    'recommend wireless'
  ];
  function useSuggestion(s: string) { setInput(s); }

  return (
    <div style={{ fontFamily: 'sans-serif', display: 'grid', gridTemplateColumns: '2fr 1fr', gap: '1rem', padding: '1rem' }}>
      <div>
        <header className="site-header">
          <h1>🛍️ E-Commerce Agent Demo</h1>
          <div className="status">WS: {wsStatus}</div>
        </header>
        {error && <div className="banner error">{error}</div>}
        {loading && <div className="spinner" />}
        <div className="suggestions">{suggestions.map(s => <button key={s} onClick={() => useSuggestion(s)}>{s}</button>)}</div>
        <div style={{ marginBottom: '1rem', display: 'flex', gap: '0.5rem', alignItems: 'center' }}>
          <input style={{ flex: 1 }} value={input} onChange={e => setInput(e.target.value)} placeholder="Type a request: e.g. add gaming mouse" />
          <button onClick={sendMessage}>Send</button>
        </div>
        <div style={{ display: 'flex', gap: '1rem' }}>
          <CatalogPanel state={state} />
          <CartPanel state={state} />
          <RecommendationsPanel state={state} />
          <FiltersPanel state={state} />
        </div>
      </div>
      <div>
        <h3>Conversation</h3>
        <div className="conversation-container">
          <ul className="chat">{conversation.map((t,i) => <li key={i} className={`bubble ${t.role}`}>
            <div className="bubble-text">{t.text}</div>
            <div className="bubble-time">{new Date().toLocaleTimeString()}</div>
          </li>)}</ul>
        </div>
      </div>
    </div>
  );
}
