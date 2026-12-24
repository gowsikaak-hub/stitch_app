const crypto = require('crypto');

// 128 random bits: codes can't be guessed and two restaurants can't end up sharing one.
const CODE_PATTERN = /^[A-Za-z0-9_-]{22}$/;

function createQrCode() {
  return crypto.randomBytes(16).toString('base64url');
}

function isQrCode(value) {
  return typeof value === 'string' && CODE_PATTERN.test(value);
}

module.exports = { createQrCode, isQrCode };
