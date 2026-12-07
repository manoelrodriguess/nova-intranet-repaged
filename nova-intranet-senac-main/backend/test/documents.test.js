import assert from 'node:assert/strict';
import { test } from 'node:test';
import { db } from '../src/config/db.js';
import { deleteDocument, adminListDocuments } from '../src/controllers/documents.controller.js';

function response() {
  return {
    statusCode: 200,
    status(code) { this.statusCode = code; return this; },
    send() { return this; },
    json(body) { this.body = body; return this; },
  };
}

test('hides a document with the requesting user and preserves the original audit on retry', async ({ mock }) => {
  const query = mock.method(db, 'query', async (sql) => {
    if (sql.includes('UPDATE documents') && query.mock.callCount() === 0) {
      return [[{ id: 'document-1', is_active: true }]];
    }
    return [[]];
  });
  const req = { params: { id: 'document-1' }, user: { chapa: '12345' } };

  assert.equal((await deleteDocument(req, response())).statusCode, 204);
  assert.equal((await deleteDocument(req, response())).statusCode, 204);
  assert.equal(query.mock.callCount(), 3);

  const [update, params] = query.mock.calls[0].arguments;
  assert.match(update, /is_active = 0, hidden_by = \?, hidden_at = SYSUTCDATETIME\(\)/);
  assert.match(update, /WHERE id = \? AND hidden_at IS NULL/);
  assert.deepEqual(params, ['12345', 'document-1']);

  const [audit, auditParams] = query.mock.calls[1].arguments;
  assert.match(audit, /INSERT INTO audit_logs/);
  assert.deepEqual(auditParams.slice(1, 10), [
    '12345', 'DELETE_DOCUMENT', 'documents', 'document-1', 'Documentos',
    'DELETE', 'is_active', 'Ativo', 'Oculto',
  ]);
});

test('lists only visible documents for administrators and matches new categories by their own key', async ({ mock }) => {
  const query = mock.method(db, 'query', async () => [[]]);
  const sector = 'categoria-11111111-2222-3333-4444-555555555555';
  const res = await adminListDocuments({ query: { sector }, headers: {}, user: { chapa: '12345' } }, response());
  assert.equal(res.statusCode, 200);
  const [sql, params] = query.mock.calls[1].arguments;
  assert.match(sql, /d.is_active = 1 AND t.is_active = 1 AND RTRIM\(t.title\) = \?/);
  assert.deepEqual(params, [sector, 200, 0]);
});
