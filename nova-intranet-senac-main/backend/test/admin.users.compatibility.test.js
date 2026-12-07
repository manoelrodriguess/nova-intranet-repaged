import { test } from 'node:test';
import assert from 'node:assert/strict';
import { db } from '../src/config/db.js';
import { listUsers, getUser } from '../src/controllers/admin.controller.js';

test('user reads work before and after the permissions migration', async () => {
  const originalQuery = db.query;
  try {
    for (const migrated of [false, true]) {
      db.query = async (query) => {
        if (query.includes('COL_LENGTH')) return [[{ column_length: migrated ? -1 : null }]];
        if (query.includes('COUNT(*)')) return [[{ total: 1 }]];
        assert.ok(query.includes(migrated ? 'situacao, access_permissions_json' : 'situacao, NULL AS access_permissions_json'));
        return [[{ chapa: '123', name: 'Usuário', access_permissions_json: migrated ? JSON.stringify({ level: 'completa' }) : null }]];
      };
      for (const handler of [listUsers, getUser]) {
        let result;
        await handler({ query: {}, params: { id: '123' } }, {
          json(value) { result = value; },
          status(code) { assert.fail(`Unexpected status ${code}`); },
        });
        const user = Array.isArray(result.data) ? result.data[0] : result.data;
        assert.equal(user.chapa, '123');
        assert.equal(user.access_permissions.level, migrated ? 'completa' : 'nenhuma');
      }
    }
  } finally {
    db.query = originalQuery;
  }
});
