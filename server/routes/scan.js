const router = require('express').Router();
const multer = require('multer');
const { preprocessBuffer, cropMRZ, recognizeBuffer } = require('../services/tesseract');
const { recognizeWithGemini } = require('../services/gemini');
const { recognizeWithOpenRouter } = require('../services/openrouter');
const { cleanMRZLine, findMRZLines, parseMRZ } = require('../lib/mrzParser');
const { extract } = require('../lib/visualExtractor');
const { validate } = require('../lib/validator');
const { normalizeField } = require('../lib/utils');
const { MRZ_MIN_LENGTH, MRZ_LINE_LENGTH, PASSPORT_VALIDITY_YEARS } = require('../lib/config');
const { loadSettings } = require('../services/settings');

const upload = multer({ storage: multer.memoryStorage(), limits: { fileSize: 10 * 1024 * 1024 } });

router.post('/', upload.single('image'), async (req, res) => {
  try {
    if (!req.file) return res.status(400).json({ success: false, error: 'Tidak ada gambar yang diunggah' });

    const cfg = loadSettings();
    const engine = req.body.engine || cfg.defaultEngine || 'tesseract';
    const buffer = req.file.buffer;
    const repairLogs = [];
    const logFn = (source, raw, repaired, desc) => repairLogs.push({ source, raw, repaired, desc });

    let mrzText = '', fullText = '';

    if (engine === 'tesseract') {
      const processed = await preprocessBuffer(buffer, req.body);
      const mrzCrop = await cropMRZ(processed);
      mrzText = await recognizeBuffer(mrzCrop);

      const lines = mrzText.split('\n').map(l => l.trim()).filter(l => l.length > MRZ_MIN_LENGTH);
      const cleaned = lines.map(l => cleanMRZLine(l));
      const hasValidMRZ = cleaned.some(l => l.startsWith('P') && l.length >= MRZ_LINE_LENGTH);

      fullText = await recognizeBuffer(processed);
      if (!hasValidMRZ) mrzText += '\n' + fullText;

    } else if (engine === 'gemini') {
      if (!cfg.geminiApiKey) return res.status(400).json({ success: false, error: 'GEMINI_API_KEY tidak dikonfigurasi di server' });
      const prompt = cfg.prompt || null;
      const model = cfg.geminiModel || 'gemini-1.5-flash';
      const temp = cfg.temperature !== undefined ? parseFloat(cfg.temperature) : 0.1;
      const text = await recognizeWithGemini(buffer, cfg.geminiApiKey, cfg.openrouterApiKey, prompt, model, temp);
      mrzText = text; fullText = text;

    } else if (engine === 'openrouter') {
      if (!cfg.openrouterApiKey) return res.status(400).json({ success: false, error: 'OPENROUTER_API_KEY tidak dikonfigurasi di server' });
      const prompt = cfg.prompt || null;
      const model = cfg.openrouterModel || 'google/gemini-flash-1.5';
      const temp = cfg.temperature !== undefined ? parseFloat(cfg.temperature) : 0.1;
      const text = await recognizeWithOpenRouter(buffer, cfg.openrouterApiKey, prompt, model, temp);
      mrzText = text; fullText = text;
    }

    // Parse MRZ
    const rawLines = mrzText.split('\n').map(l => l.trim()).filter(l => l.length > 15);
    const cleanedLines = rawLines.map(l => cleanMRZLine(l));
    const { mrzLine1, mrzLine2 } = findMRZLines(cleanedLines);

    // Parse visual
    const visualLines = fullText.split('\n').map(l => l.toUpperCase().trim()).filter(l => l.length > 0);
    const visual = extract(visualLines);

    let mrz = null;
    if (mrzLine1 && mrzLine2) {
      mrz = parseMRZ(mrzLine1, mrzLine2, logFn);
      if (!mrz.fullName && visual.fullName) {
        mrz.fullName = visual.fullName;
        logFn('VISUAL_MERGE', 'NULL', visual.fullName, 'Mengambil Nama Lengkap dari pembacaan visual');
      }
    }

    // Auto-repair logic
    let rawPassportNumber = mrz?.passportNumber || visual.passportNumber || '';
    let rawFullName = mrz?.fullName || visual.fullName || '';

    const autoRepair = cfg.autoRepairOcrErrors;
    if (autoRepair) {
      if (rawPassportNumber) {
        let repaired = rawPassportNumber;
        const passportMap = cfg.passportRepairMap || {};
        for (const [key, val] of Object.entries(passportMap)) {
          repaired = repaired.replace(new RegExp(key, 'g'), val);
        }
        repaired = normalizeField('passport', repaired);
        if (repaired !== rawPassportNumber) {
          logFn('REPAIR_PASSPORT', rawPassportNumber, repaired, 'Memperbaiki format nomor paspor');
          rawPassportNumber = repaired;
        }
      }
      if (rawFullName) {
        let preRepaired = rawFullName;
        const nameMap = cfg.nameRepairMap || {};
        for (const [key, val] of Object.entries(nameMap)) {
          preRepaired = preRepaired.replace(new RegExp(key, 'g'), val);
        }
        if (preRepaired !== rawFullName) {
          logFn('REPAIR_NAME', rawFullName, preRepaired, 'Mengoreksi angka typo pada nama');
          rawFullName = preRepaired;
        }
      }
    }

    const data = {
      passportNumber: rawPassportNumber,
      fullName: normalizeField('text', rawFullName),
      nationality: mrz?.nationality || cfg.defaultNationality || 'IDN',
      sex: mrz?.sex || '',
      birthDate: mrz?.birthDate || '',
      expiryDate: mrz?.expiryDate || '',
      placeOfIssue: visual.placeOfIssue || '',
    };

    if (data.expiryDate) {
      const exp = new Date(data.expiryDate);
      const yr = exp.getFullYear() - PASSPORT_VALIDITY_YEARS;
      data.issueDate = `${yr}-${String(exp.getMonth()+1).padStart(2,'0')}-${String(exp.getDate()).padStart(2,'0')}`;
    } else {
      data.issueDate = '';
    }

    const warnings = validate({ ...data, visualPassport: visual.passportNumber, mrzPassport: mrz?.passportNumber }, cfg);
    const mrzRaw = mrzLine1 && mrzLine2 ? `${mrzLine1}\n${mrzLine2}` : '';

    res.json({ success: true, data: { ...data, mrz: mrzRaw }, warnings, repairLogs, engine });

  } catch (err) {
    console.error('[SCAN ERROR]', err);
    res.status(500).json({ success: false, error: err.message });
  }
});

module.exports = router;
