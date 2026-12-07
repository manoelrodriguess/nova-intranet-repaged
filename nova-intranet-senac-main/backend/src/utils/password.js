import bcrypt from 'bcryptjs';

export async function hashPassword(password) {
  const salt = await bcrypt.genSalt(10);
  return bcrypt.hash(password, salt);
}

export async function verifyPassword(password, hash) {
  if (!hash || typeof hash !== 'string') return false;
  const isBcryptHash = hash.startsWith('$2a$') || hash.startsWith('$2b$') || hash.startsWith('$2y$');
  if (!isBcryptHash) {
    return password === hash;
  }
  return bcrypt.compare(password, hash);
}
