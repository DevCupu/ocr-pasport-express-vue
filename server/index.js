require('dotenv').config();
const express = require('express');
const cors = require('cors');
const path = require('path');

const app = express();
const PORT = process.env.PORT || 3000;

app.use(cors());
app.use(express.json());

app.use('/api/scan', require('./routes/scan'));
app.use('/api/manifest', require('./routes/manifest'));

const { loadSettings, saveSettings } = require('./services/settings');

app.get('/api/config', (req, res) => {
  const cfg = loadSettings();
  
  const maskKey = (key) => {
    if (!key) return '';
    if (key.length <= 8) return '********';
    return key.substring(0, 8) + '...' + '*'.repeat(Math.max(4, key.length - 12));
  };

  res.json({
    success: true,
    data: {
      ...cfg,
      geminiApiKey: undefined, // Hide raw key
      openrouterApiKey: undefined, // Hide raw key
      geminiApiKeyMasked: maskKey(cfg.geminiApiKey),
      openrouterApiKeyMasked: maskKey(cfg.openrouterApiKey),
      engines: {
        tesseract: true,
        gemini: !!cfg.geminiApiKey,
        openrouter: !!cfg.openrouterApiKey,
      }
    }
  });
});

app.post('/api/config', (req, res) => {
  try {
    const active = loadSettings();
    const newCfg = { ...req.body };

    // Keep existing key if client sent masked placeholder
    if (newCfg.geminiApiKey === undefined || newCfg.geminiApiKey === '' || newCfg.geminiApiKey.includes('...')) {
      if (newCfg.geminiApiKey === '') {
        newCfg.geminiApiKey = '';
      } else {
        newCfg.geminiApiKey = active.geminiApiKey;
      }
    }
    if (newCfg.openrouterApiKey === undefined || newCfg.openrouterApiKey === '' || newCfg.openrouterApiKey.includes('...')) {
      if (newCfg.openrouterApiKey === '') {
        newCfg.openrouterApiKey = '';
      } else {
        newCfg.openrouterApiKey = active.openrouterApiKey;
      }
    }

    const success = saveSettings(newCfg);
    res.json({ success });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// Serve built Vue in production
if (process.env.NODE_ENV === 'production') {
  app.use(express.static(path.join(__dirname, '../dist')));
  app.get('*', (req, res) => res.sendFile(path.join(__dirname, '../dist/index.html')));
}

app.listen(PORT, () => console.log(`OCR Paspor Pro running on http://localhost:${PORT}`));
