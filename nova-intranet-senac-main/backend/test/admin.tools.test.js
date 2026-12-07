import assert from 'assert';
import { describe, it } from 'node:test';
import { isNonEmptyString, isValidUrl } from '../src/controllers/admin.tools.controller.js';

describe('admin.tools.controller validators', () => {
  it('isNonEmptyString should accept valid strings', () => {
    assert.strictEqual(isNonEmptyString('Hello'), true);
    assert.strictEqual(isNonEmptyString('  A '), true);
  });

  it('isNonEmptyString should reject non-strings or empty', () => {
    assert.strictEqual(isNonEmptyString(''), false);
    assert.strictEqual(isNonEmptyString('   '), false);
    assert.strictEqual(isNonEmptyString(null), false);
    assert.strictEqual(isNonEmptyString(undefined), false);
  });

  it('isValidUrl accepts # anchors and http(s) urls', () => {
    assert.strictEqual(isValidUrl('#section'), true);
    assert.strictEqual(isValidUrl('http://example.com'), true);
    assert.strictEqual(isValidUrl('https://example.com/path'), true);
  });

  it('isValidUrl rejects invalid urls', () => {
    assert.strictEqual(isValidUrl('ftp://example.com'), false);
    assert.strictEqual(isValidUrl('notaurl'), false);
    assert.strictEqual(isValidUrl(''), false);
  });
});
