const { GRACE_PERIOD_MONTHS } = require('./config');

function validate(data, config = {}) {
  const warnings = [];
  const today = new Date();
  const minExpiryMonths = parseInt(config.minExpiryMonths) || 6;
  const childAgeLimit = parseInt(config.childAgeLimit) || 12;

  if (data.expiryDate) {
    const exp = new Date(data.expiryDate);
    if (exp <= today) {
      warnings.push('Paspor telah KADALUARSA! Jemaah tidak bisa diberangkatkan.');
    } else {
      const grace = new Date();
      grace.setMonth(today.getMonth() + minExpiryMonths);
      if (exp < grace) warnings.push(`Masa aktif paspor kurang dari ${minExpiryMonths} bulan! Segera lakukan perpanjangan.`);
    }
  }

  if (data.birthDate) {
    const dob = new Date(data.birthDate);
    let age = today.getFullYear() - dob.getFullYear();
    const m = today.getMonth() - dob.getMonth();
    if (m < 0 || (m === 0 && today.getDate() < dob.getDate())) {
      age--;
    }
    if (age < childAgeLimit) {
      warnings.push(`Kategori penumpang Anak-Anak/Bayi (Usia saat ini: ${age} tahun, di bawah batas ${childAgeLimit} tahun).`);
    }
  }

  if (!data.placeOfIssue) warnings.push('KANTOR PENERBIT tidak terdeteksi. Silakan isi secara manual.');

  if (data.visualPassport && data.mrzPassport && data.visualPassport !== data.mrzPassport) {
    warnings.push(`Kecocokan No. Paspor ragu: Visual (${data.visualPassport}) vs MRZ (${data.mrzPassport}).`);
  }

  return warnings;
}

module.exports = { validate };
