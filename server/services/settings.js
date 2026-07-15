const fs = require('fs');
const path = require('path');

const SETTINGS_PATH = path.join(__dirname, '../settings.json');

const defaultSettings = {
  geminiApiKey: process.env.GEMINI_API_KEY || '',
  openrouterApiKey: process.env.OPENROUTER_API_KEY || '',
  defaultEngine: 'tesseract',
  enableFallback: true,
  geminiModel: 'gemini-1.5-flash',
  openrouterModel: 'google/gemini-flash-1.5',
  prompt: `Extract all text visible in this passport image. Output raw text only, line by line.
For the MRZ zone (two lines at the bottom containing < characters), reproduce every character exactly including all < symbols.
No labels, no explanations, no markdown. Raw extracted text only.`,
  temperature: 0.1,
  minExpiryMonths: 6,
  defaultNationality: 'IDN',
  childAgeLimit: 12,
  autoRepairOcrErrors: true,
  autoCapitalizeName: true,
  nameRepairMap: {
    '0': 'O',
    '1': 'I',
    '2': 'Z',
    '5': 'S',
    '8': 'B',
    '6': 'G'
  },
  passportRepairMap: {
    'O': '0',
    'I': '1',
    'L': '1',
    'S': '5',
    'B': '8',
    'G': '6',
    'Z': '2'
  }
};

let activeSettings = null;

function loadSettings() {
  if (activeSettings) return activeSettings;
  
  try {
    if (fs.existsSync(SETTINGS_PATH)) {
      const data = fs.readFileSync(SETTINGS_PATH, 'utf8');
      activeSettings = { ...defaultSettings, ...JSON.parse(data) };
    } else {
      activeSettings = { ...defaultSettings };
      saveSettings(activeSettings);
    }
  } catch (err) {
    console.error('Gagal memuat settings.json, menggunakan nilai default:', err);
    activeSettings = { ...defaultSettings };
  }
  return activeSettings;
}

function saveSettings(settings) {
  try {
    activeSettings = { ...activeSettings, ...settings };
    fs.writeFileSync(SETTINGS_PATH, JSON.stringify(activeSettings, null, 2), 'utf8');
    return true;
  } catch (err) {
    console.error('Gagal menulis settings.json:', err);
    return false;
  }
}

module.exports = {
  loadSettings,
  saveSettings
};
