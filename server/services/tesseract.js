const Tesseract = require('tesseract.js');
const sharp = require('sharp');
const { OPTIMAL_WIDTH, MRZ_CROP_RATIO, TESSERACT_LANG, TESSERACT_WHITELIST } = require('../lib/config');

let worker = null;

async function getWorker() {
  if (worker) return worker;
  worker = await Tesseract.createWorker(TESSERACT_LANG, 1);
  await worker.setParameters({
    tessedit_char_whitelist: TESSERACT_WHITELIST,
    tessedit_pageseg_mode: '6',
  });
  return worker;
}

async function preprocessBuffer(buffer, settings = {}) {
  const grayscale = settings.grayscale === 'true' || settings.grayscale === true;
  const doSharpen = settings.sharpen === 'true' || settings.sharpen === true;
  const doThreshold = settings.threshold === 'true' || settings.threshold === true;
  const contrast = parseFloat(settings.contrast) || 1.5;
  const brightness = parseFloat(settings.brightness) || 0;
  const rotate = parseInt(settings.rotate) || 0;

  let img = sharp(buffer);
  if (rotate !== 0) img = img.rotate(rotate);
  img = img.resize(OPTIMAL_WIDTH, null, { fit: 'inside', withoutEnlargement: false });
  if (grayscale) img = img.grayscale();
  if (contrast !== 1 || brightness !== 0) img = img.linear(contrast, brightness);
  if (doSharpen) img = img.convolve({ width: 3, height: 3, kernel: [0,-7,0,-7,38,-7,0,-7,0], scale: 10 });
  if (doThreshold) img = img.threshold();
  return img.png().toBuffer();
}

async function cropMRZ(buffer) {
  const meta = await sharp(buffer).metadata();
  const cropH = Math.floor(meta.height * MRZ_CROP_RATIO);
  return sharp(buffer)
    .extract({ left: 0, top: meta.height - cropH, width: meta.width, height: cropH })
    .toBuffer();
}

async function recognizeBuffer(buf) {
  const w = await getWorker();
  const result = await w.recognize(buf);
  return result.data.text;
}

module.exports = { preprocessBuffer, cropMRZ, recognizeBuffer };
