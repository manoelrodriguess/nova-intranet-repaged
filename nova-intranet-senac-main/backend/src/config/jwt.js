import jwt from 'jsonwebtoken';

const ACCESS_SECRET = process.env.JWT_ACCESS_SECRET || process.env.JWT_SECRET;
const REFRESH_SECRET = process.env.JWT_REFRESH_SECRET || process.env.JWT_REFRESH;
const PASSWORD_RESET_SECRET = process.env.JWT_PASSWORD_RESET_SECRET || ACCESS_SECRET;

export function signAccessToken(payload) {
  if (!ACCESS_SECRET) throw new Error('Access token secret not configured (JWT_ACCESS_SECRET)');
  return jwt.sign(payload, ACCESS_SECRET, { expiresIn: '30m' });
}

export function signRefreshToken(payload) {
  if (!REFRESH_SECRET) throw new Error('Refresh token secret not configured (JWT_REFRESH_SECRET)');
  return jwt.sign(payload, REFRESH_SECRET, { expiresIn: '7d' });
}

export function verifyAccessToken(token) {
  if (!ACCESS_SECRET) throw new Error('Access token secret not configured (JWT_ACCESS_SECRET)');
  return jwt.verify(token, ACCESS_SECRET);
}

export function verifyRefreshToken(token) {
  if (!REFRESH_SECRET) throw new Error('Refresh token secret not configured (JWT_REFRESH_SECRET)');
  return jwt.verify(token, REFRESH_SECRET);
}

export function signPasswordResetToken(payload) {
  if (!PASSWORD_RESET_SECRET) throw new Error('Password reset token secret not configured (JWT_PASSWORD_RESET_SECRET)');
  return jwt.sign({ ...payload, purpose: 'password_reset' }, PASSWORD_RESET_SECRET, { expiresIn: '15m' });
}

export function verifyPasswordResetToken(token) {
  if (!PASSWORD_RESET_SECRET) throw new Error('Password reset token secret not configured (JWT_PASSWORD_RESET_SECRET)');
  const decoded = jwt.verify(token, PASSWORD_RESET_SECRET);
  if (decoded?.purpose !== 'password_reset') {
    throw new Error('Invalid password reset token purpose');
  }
  return decoded;
}
