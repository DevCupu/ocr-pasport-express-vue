const { ICAO_WEIGHTS } = require('./config');

function padEnd(str, len) {
  return str.padEnd(len, '<').substring(0, len);
}

function forceNumeric(str) {
  return str
    .replace(/O/g, '0').replace(/D/g, '0')
    .replace(/[IilLtT]/g, '1').replace(/Z/g, '2')
    .replace(/S/g, '5').replace(/G/g, '6')
    .replace(/B/g, '8').replace(/g/g, '9')
    .replace(/[^0-9]/g, '0');
}

function parseMRZDate(yymmdd, isBirthDate) {
  if (!/^\d{6}$/.test(yymmdd)) return '';
  const yy = parseInt(yymmdd.substring(0, 2));
  const mm = yymmdd.substring(2, 4);
  const dd = yymmdd.substring(4, 6);
  const currentYear = new Date().getFullYear();
  const currentCentury = Math.floor(currentYear / 100) * 100;
  const yearCutoff = currentYear % 100;
  let fullYear = currentCentury + yy;
  if (isBirthDate) {
    if (yy > yearCutoff) fullYear = currentCentury - 100 + yy;
  } else {
    if (yy < yearCutoff - 10) fullYear = currentCentury + 100 + yy;
  }
  return `${fullYear}-${mm}-${dd}`;
}

function calculateICAOChecksum(str) {
  let sum = 0;
  for (let i = 0; i < str.length; i++) {
    const char = str.charAt(i);
    let val = 0;
    if (char >= '0' && char <= '9') val = parseInt(char);
    else if (char >= 'A' && char <= 'Z') val = char.charCodeAt(0) - 55;
    sum += val * ICAO_WEIGHTS[i % 3];
  }
  return sum % 10;
}

function normalizeField(type, text) {
  if (!text) return '';
  let cleaned = text.trim().toUpperCase();
  if (type === 'passport') {
    cleaned = cleaned.replace(/\s/g, '');
    if (cleaned.length < 5) return cleaned;
    let first = cleaned.charAt(0);
    let rest = cleaned.substring(1);
    if (first === '0' || first === '<') first = 'C';
    if (first === '1') first = 'I';
    if (first === '5') first = 'S';
    if (first === '8') first = 'B';
    rest = rest.replace(/O/g,'0').replace(/I/g,'1').replace(/L/g,'1')
               .replace(/S/g,'5').replace(/B/g,'8').replace(/G/g,'6').replace(/Z/g,'2');
    return first + rest;
  }
  if (type === 'text') {
    return cleaned.replace(/[0-9]/g,'').replace(/[^A-Z\s]/g,'').replace(/\s+/g,' ');
  }
  return cleaned;
}

module.exports = { padEnd, forceNumeric, parseMRZDate, calculateICAOChecksum, normalizeField };
