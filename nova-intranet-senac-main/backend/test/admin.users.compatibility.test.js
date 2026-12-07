import { test } from 'node:test';
import assert from 'node:assert/strict';
import { db } from '../src/config/db.js';
import { listUsers, getUser, updateUser } from '../src/controllers/admin.controller.js';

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

test('user update saves the new chapa and audits the updated record', async (t) => {
  const existing = { chapa: '123', email: 'teste@intranet.local', nome: 'Teste' };
  let saved = existing;
  const query = t.mock.method(db, 'query', async (sql, params) => {
    if (sql.includes('COL_LENGTH')) return [[{ column_length: null }]];
    if (sql.startsWith('UPDATE')) {
      assert.match(sql, /SET chapa = \? WHERE chapa = \?/);
      assert.deepEqual(params, ['456', '123']);
      saved = { ...saved, chapa: params[0] };
      return [[{ affected_rows: 1 }]];
    }
    if (sql.startsWith('SELECT TOP 1')) {
      return [params[0] === saved.chapa ? [saved] : []];
    }
    return [[]];
  });

  await updateUser({ params: { id: '123' }, body: { chapa: ' 456 ' }, headers: {} }, {
    json(value) { assert.deepEqual(value, { ok: true }); },
    status(code) { assert.fail(`Unexpected status ${code}`); },
  });

  const audit = query.mock.calls.find(({ arguments: [sql] }) => sql.includes('INSERT INTO audit_logs'));
  assert.equal(audit.arguments[1][4], '456');
  assert.equal(JSON.parse(audit.arguments[1][8]).chapa, '123');
  assert.equal(JSON.parse(audit.arguments[1][9]).chapa, '456');
  assert.equal(saved.email, existing.email);
});
