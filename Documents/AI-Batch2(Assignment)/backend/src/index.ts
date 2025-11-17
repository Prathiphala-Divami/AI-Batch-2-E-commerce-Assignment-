import express from 'express';
import cors from 'cors';
import { WebSocketServer } from 'ws';
import { getState } from './state/store';
import { Agent } from './agent/Agent';

const app = express();
app.use(cors());
app.use(express.json());
const agent = new Agent();

app.get('/state', (_req, res) => { res.json(getState()); });
app.post('/message', (req, res) => {
  const { text } = req.body || {};
  const result = agent.handleMessage(text || '');
  broadcast({ type: 'agent_reply', payload: result });
  res.json(result);
});

const server = app.listen(3000, () => console.log('Backend listening on 3000'));
const wss = new WebSocketServer({ server });

function broadcast(msg: any) {
  const data = JSON.stringify(msg);
  wss.clients.forEach((c: any) => { try { c.send(data); } catch { /* ignore */ } });
}

wss.on('connection', (ws: any) => {
  ws.send(JSON.stringify({ type: 'state_init', payload: getState() }));
});
