export function isValidUlid(id) {
  // ULID: 26 chars, Crockford base32 (case-insensitive)
  return typeof id === 'string' && /^[0-9A-HJKMNP-TV-Z]{26}$/i.test(id);
}
