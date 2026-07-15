const { IMMIGRATION_OFFICES } = require('./config');
const { normalizeField } = require('./utils');

function extract(lines) {
  return {
    passportNumber: _findPassportNumber(lines),
    fullName: _findFullName(lines),
    placeOfIssue: _findPlaceOfIssue(lines),
  };
}

function _findPassportNumber(lines) {
  for (const line of lines) {
    const clean = line.replace(/\s/g, '');
    const match = clean.match(/[A-Z]\d{7,8}/);
    if (match) return normalizeField('passport', match[0]);
  }
  return '';
}

function _findPlaceOfIssue(lines) {
  let detected = '';
  for (const line of lines) {
    if (line.includes('KANTOR IMIGRASI') || line.includes('IMIGRASI') || line.includes('DIKELUARKAN') || line.includes('PLACE OF ISSUE')) {
      for (const office of IMMIGRATION_OFFICES) {
        if (line.includes(office)) { detected = office; break; }
      }
      if (!detected) {
        let cleaned = line.replace(/KANTOR|IMIGRASI|KELAS|TPI|REPUBLIK|INDONESIA|KANIM|NON|HUKUM|DAN|HAM|KEMENTERIAN|PEJABAT|PENERBIT/g, '').trim();
        cleaned = cleaned.replace(/[^A-Z\s]/g, '').replace(/\s+/g, ' ').trim();
        if (cleaned.length > 3) detected = cleaned;
      }
    }
    if (detected) break;
  }
  if (!detected) {
    for (const line of lines) {
      for (const office of IMMIGRATION_OFFICES) {
        if (new RegExp('\\b' + office + '\\b', 'i').test(line)) { detected = office; break; }
      }
      if (detected) break;
    }
  }
  return detected;
}

function _findFullName(lines) {
  for (let i = 0; i < lines.length; i++) {
    const line = lines[i];
    if (line.includes('NAMA LENGKAP') || line.includes('FULL NAME') || line.includes('NAME')) {
      if (i + 1 < lines.length) {
        const next = lines[i + 1];
        if (/^[A-Z\s]{4,60}$/.test(next) && !next.includes('REPUBLIK') && !next.includes('INDONESIA') && !next.includes('PASPOR')) return next.trim();
      }
    }
  }
  for (const line of lines) {
    if (/^[A-Z\s]{8,50}$/.test(line) &&
      !['REPUBLIK','INDONESIA','KANTOR','IMIGRASI','PASPOR','DIKELUARKAN','MINISTRY','AUTHORITY'].some(w => line.includes(w))) {
      return line.trim();
    }
  }
  return '';
}

module.exports = { extract };
