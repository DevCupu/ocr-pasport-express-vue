const { MRZ_MIN_LENGTH_STRICT, MRZ_LINE_LENGTH } = require('./config');
const { padEnd, forceNumeric, parseMRZDate, calculateICAOChecksum, normalizeField } = require('./utils');

function cleanMRZLine(line) {
  let cleaned = line.replace(/\s/g, '').toUpperCase();
  cleaned = cleaned.replace(/[KkCc(){}[\]]/g, '<');
  let result = '';
  for (let i = 0; i < cleaned.length; i++) {
    let char = cleaned[i];
    if (char === '0' && i > 30 && cleaned.substring(i).replace(/0/g, '<').startsWith('<')) char = '<';
    result += char;
  }
  return result;
}

function findMRZLines(cleanedLines) {
  let mrzLine1 = null, mrzLine2 = null;
  for (let i = 0; i < cleanedLines.length; i++) {
    const line = cleanedLines[i];
    if (line.startsWith('P') && line.length >= MRZ_MIN_LENGTH_STRICT) {
      mrzLine1 = padEnd(line, MRZ_LINE_LENGTH);
      if (i + 1 < cleanedLines.length) mrzLine2 = padEnd(cleanedLines[i + 1], MRZ_LINE_LENGTH);
      break;
    }
  }
  if (!mrzLine1 && cleanedLines.length >= 2) {
    const linesWithArrows = cleanedLines.filter(l => (l.match(/</g) || []).length > 6);
    if (linesWithArrows.length >= 2) {
      mrzLine1 = padEnd(linesWithArrows[0], MRZ_LINE_LENGTH);
      mrzLine2 = padEnd(linesWithArrows[1], MRZ_LINE_LENGTH);
    }
  }
  return { mrzLine1, mrzLine2 };
}

function parseMRZ(line1, line2, repairLogFn) {
  const data = {};
  data.docType = line1.substring(0, 2);
  data.issuingState = line1.substring(2, 5).replace(/</g, '');
  const nameField = line1.substring(5, 44);
  const nameParts = nameField.split('<<');
  const surname = nameParts[0] ? nameParts[0].replace(/</g, ' ').trim() : '';
  const givenName = nameParts[1] ? nameParts[1].replace(/</g, ' ').trim() : '';
  data.fullName = (givenName ? `${givenName} ${surname}` : surname).replace(/\s+/g, ' ').trim();

  let rawPassportNum = line2.substring(0, 9);
  let passportCheckDigit = line2.substring(9, 10);
  let passportCleaned = normalizeField('passport', rawPassportNum);

  if (calculateICAOChecksum(passportCleaned) !== parseInt(passportCheckDigit) && repairLogFn) {
    if (passportCleaned.startsWith('<')) {
      const testNum = 'C' + passportCleaned.substring(1);
      if (calculateICAOChecksum(testNum) === parseInt(passportCheckDigit)) {
        repairLogFn('CHECKSUM_REPAIR', passportCleaned, testNum, 'Memperbaiki karakter pembuka No. Paspor');
        passportCleaned = testNum;
      }
    }
    if (calculateICAOChecksum(passportCleaned) !== parseInt(passportCheckDigit) && repairLogFn) {
      repairLogFn('CHECKSUM_WARN', rawPassportNum, passportCleaned, 'Checksum No. Paspor tidak valid setelah perbaikan otomatis');
    }
  }
  data.passportNumber = passportCleaned.replace(/</g, '');
  data.nationality = line2.substring(10, 13).replace(/</g, '').trim();

  const birthRaw = line2.substring(13, 19);
  const birthCleaned = forceNumeric(birthRaw);
  if (birthCleaned !== birthRaw && repairLogFn) repairLogFn('NUMERIC_REPAIR', birthRaw, birthCleaned, 'Mengoreksi huruf pada Tanggal Lahir');
  data.birthDate = parseMRZDate(birthCleaned, true);

  data.sex = line2.substring(20, 21);
  if (data.sex !== 'M' && data.sex !== 'F') {
    if (['1','I','H'].includes(data.sex)) { repairLogFn?.('SEX_KOREKSI', data.sex, 'M', 'Mengoreksi ke Laki-laki'); data.sex = 'M'; }
    else if (['P','4'].includes(data.sex)) { repairLogFn?.('SEX_KOREKSI', data.sex, 'F', 'Mengoreksi ke Perempuan'); data.sex = 'F'; }
    else data.sex = '';
  }

  const expiryRaw = line2.substring(21, 27);
  const expiryCleaned = forceNumeric(expiryRaw);
  if (expiryCleaned !== expiryRaw && repairLogFn) repairLogFn('NUMERIC_REPAIR', expiryRaw, expiryCleaned, 'Mengoreksi huruf pada Tanggal Kadaluarsa');
  data.expiryDate = parseMRZDate(expiryCleaned, false);

  return data;
}

module.exports = { cleanMRZLine, findMRZLines, parseMRZ };
