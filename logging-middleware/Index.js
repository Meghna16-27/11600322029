// backend/index.js
const express = require('express');
const bodyParser = require('body-parser');
const cors = require('cors');
const logger = require('./logger');
const app = express();
const PORT = 5000;

app.use(cors());
app.use(bodyParser.json());
app.use(logger);

const urlDatabase = {};

function generateShortCode(length = 6) {
  const chars = 'abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';
  let code = '';
  for (let i = 0; i < length; i++) {
    code += chars.charAt(Math.floor(Math.random() * chars.length));
  }
  return code;
}

app.post('/api/shorten', (req, res) => {
  const { originalUrl, customCode, expiryMinutes } = req.body;

  if (!originalUrl || !/^https?:\/\/.+/.test(originalUrl)) {
    return res.status(400).json({ error: 'Invalid URL' });
  }

  const code = customCode || generateShortCode();
  const isCustom = !!customCode;

  if (!/^[a-zA-Z0-9]+$/.test(code)) {
    return res.status(400).json({ error: 'Shortcode must be alphanumeric' });
  }

  if (urlDatabase[code]) {
    return res.status(400).json({ error: 'Shortcode already exists' });
  }

  const now = Date.now();
  const ttl = expiryMinutes ? expiryMinutes * 60 * 1000 : 30 * 60 * 1000;

  urlDatabase[code] = {
    originalUrl,
    createdAt: now,
    expiresAt: now + ttl
  };

  res.json({ shortUrl: `http://localhost:5000/${code}`, expiresAt: new Date(now + ttl).toISOString() });
});

app.get('/:shortcode', (req, res) => {
  const code = req.params.shortcode;
  const data = urlDatabase[code];

  if (!data) {
    return res.status(404).send('Shortcode not found');
  }

  if (Date.now() > data.expiresAt) {
    return res.status(410).send('Link expired');
  }

  res.redirect(data.originalUrl);
});

app.listen(PORT, () => {
  console.log(`Server running at http://localhost:${PORT}`);
});
