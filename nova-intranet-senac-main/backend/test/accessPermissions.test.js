import { test } from 'node:test';
import assert from 'node:assert/strict';
import { normalizeAccessPermissions, readAccessPermissions } from '../src/utils/accessPermissions.js';

test('complete and no access override individual selections', () => {
  assert.deepEqual(normalizeAccessPermissions({ level: 'completa', sql: false }), { level: 'completa', sql: true, psg: true, sites_senac: true });
  assert.deepEqual(normalizeAccessPermissions({ level: 'nenhuma', sql: true }), { level: 'nenhuma', sql: false, psg: false, sites_senac: false });
});

test('partial access preserves separate selections through storage', () => {
  const value = { level: 'parcial', sql: false, psg: true, sites_senac: false };
  assert.deepEqual(readAccessPermissions(JSON.stringify(value)), value);
  assert.throws(() => normalizeAccessPermissions({ ...value, sql: 'false' }));
  assert.throws(() => normalizeAccessPermissions({ ...value, level: 'invalid' }));
});

test('missing or corrupt stored permissions grant no access', () => {
  for (const value of [null, undefined, '{invalid', '{}']) {
    assert.deepEqual(readAccessPermissions(value), { level: 'nenhuma', sql: false, psg: false, sites_senac: false });
  }
});
