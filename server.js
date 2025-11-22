const express = require('express');
const cors = require('cors');
const bodyParser = require('body-parser');
require('dotenv').config();
const { spawn } = require('child_process');

const app = express();
app.use(cors());
app.use(bodyParser.json());

const PORT = process.env.PORT || 3000;
const API_KEY = process.env.API_KEY;

function requireApiKey(req, res, next) {
  const key = req.header('x-api-key');
  if (!key || key !== API_KEY) {
    return res.status(401).json({ error: 'Unauthorized' });
  }
  next();
}

app.get('/api/health', (req, res) => {
  res.json({ ok: true, ts: Date.now() });
});

app.post('/api/start-session', requireApiKey, (req, res) => {
  const { email, password } = req.body;
  if (!email || !password) return res.status(400).json({ error: 'Missing credentials' });

  const worker = spawn('python3', ['./worker/iq_worker.py']);
  worker.stdin.write(JSON.stringify({ email, password }));
  worker.stdin.end();

  let stdout = '';
  let stderr = '';

  worker.stdout.on('data', (d) => (stdout += d.toString()));
  worker.stderr.on('data', (d) => (stderr += d.toString()));

  worker.on('close', (code) => {
    if (code !== 0) {
      return res.status(500).json({ error: 'Worker failed', details: stderr });
    }
    try {
      const parsed = JSON.parse(stdout);
      return res.json({ ok: true, session: parsed });
    } catch {
      return res.json({ ok: true, raw: stdout });
    }
  });
});

app.post('/api/trade', requireApiKey, (req, res) => {
  const { asset, action, amount } = req.body;
  if (!asset || !action || !amount) return res.status(400).json({ error: 'Missing fields' });
  res.json({ ok: true, trade: { id: Date.now(), asset, action, amount } });
});

app.get('/api/events', requireApiKey, (req, res) => {
  res.set({ 'Content-Type': 'text/event-stream', 'Cache-Control': 'no-cache', Connection: 'keep-alive' });

  const timer = setInterval(() => {
    res.write(`data: ${JSON.stringify({ ping: Date.now() })}\n\n`);
  }, 15000);

  req.on('close', () => clearInterval(timer));
});

app.listen(PORT, () => console.log(`Backend running on ${PORT}`));
