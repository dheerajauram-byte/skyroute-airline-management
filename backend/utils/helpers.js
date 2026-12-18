const crypto = require('crypto');

function generatePNR() {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  let pnr = 'SR';
  for (let i = 0; i < 4; i += 1) {
    pnr += chars[crypto.randomInt(0, chars.length)];
  }
  return pnr;
}

function generateTransactionRef(prefix = 'TXN') {
  const stamp = Date.now().toString(36).toUpperCase();
  const rand = crypto.randomBytes(3).toString('hex').toUpperCase();
  return `${prefix}-${stamp}-${rand}`;
}

function generateFrequentFlyerNo() {
  return `SRFF${crypto.randomInt(100000, 999999)}`;
}

function maskAccountInfo(method, rawAccount = '') {
  const cleaned = String(rawAccount || '').trim();
  if (!cleaned) return `${method} Verified`;
  if (method === 'UPI') {
    const [handle, domain] = cleaned.split('@');
    if (!domain) return '***@upi';
    return `${handle.slice(0, 2)}***@${domain}`;
  }
  if (method === 'Credit Card' || method === 'Debit Card') {
    const digits = cleaned.replace(/\D/g, '');
    const last4 = digits.slice(-4) || '0000';
    return `**** **** **** ${last4}`;
  }
  return `${cleaned.slice(0, 3)}***`;
}

module.exports = {
  generatePNR,
  generateTransactionRef,
  generateFrequentFlyerNo,
  maskAccountInfo
};
