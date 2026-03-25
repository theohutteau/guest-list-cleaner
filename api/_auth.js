const crypto = require('crypto');

const COOKIE_NAME = 'guest_list_cleaner_unlock';
const COOKIE_MAX_AGE = 60 * 60 * 24 * 365; // 1 year
const SCOPE = 'guest-list-cleaner';

function base64url(input) {
  return Buffer.from(input).toString('base64url');
}

function sign(payload, secret) {
  return crypto.createHmac('sha256', secret).update(payload).digest('base64url');
}

function createUnlockToken(secret) {
  const payload = JSON.stringify({
    scope: SCOPE,
    exp: Math.floor(Date.now() / 1000) + COOKIE_MAX_AGE,
  });

  const encoded = base64url(payload);
  const signature = sign(encoded, secret);
  return `${encoded}.${signature}`;
}

function verifyUnlockToken(token, secret) {
  if (!token || !secret || !token.includes('.')) return false;

  const [encoded, providedSignature] = token.split('.');
  const expectedSignature = sign(encoded, secret);

  try {
    if (!crypto.timingSafeEqual(Buffer.from(providedSignature), Buffer.from(expectedSignature))) {
      return false;
    }
  } catch {
    return false;
  }

  try {
    const payload = JSON.parse(Buffer.from(encoded, 'base64url').toString('utf8'));
    if (payload.scope !== SCOPE) return false;
    if (!payload.exp || payload.exp < Math.floor(Date.now() / 1000)) return false;
    return true;
  } catch {
    return false;
  }
}

function parseCookies(header = '') {
  return Object.fromEntries(
    header
      .split(';')
      .map((part) => part.trim())
      .filter(Boolean)
      .map((part) => {
        const index = part.indexOf('=');
        const key = index >= 0 ? part.slice(0, index) : part;
        const value = index >= 0 ? part.slice(index + 1) : '';
        return [key, decodeURIComponent(value)];
      })
  );
}

function setUnlockCookie(res, token) {
  const cookie = [
    `${COOKIE_NAME}=${encodeURIComponent(token)}`,
    'Path=/',
    'HttpOnly',
    'Secure',
    'SameSite=Lax',
    `Max-Age=${COOKIE_MAX_AGE}`,
  ].join('; ');

  res.setHeader('Set-Cookie', cookie);
}

module.exports = {
  COOKIE_NAME,
  createUnlockToken,
  verifyUnlockToken,
  parseCookies,
  setUnlockCookie,
};
