import assert from 'assert';
import { describe, it, before, after } from 'node:test';
import app from '../src/app.js';
import { db } from '../src/config/db.js';
import { newId } from '../src/utils/id.js';
import { hashPassword } from '../src/utils/password.js';

let adminId;
let toolId;
let server;
let baseUrl;
let skipIntegration = false;

before(async () => {
  // ensure DB connection - if not available, skip integration tests
  try {
    await db.query('SELECT 1');
  } catch (err) {
    console.warn('Skipping integration tests: DB not available or misconfigured.', err.message || err);
    skipIntegration = true;
    return;
  }

  // create a temporary admin user
  adminId = newId();
  const passHash = await hashPassword('admin-pass-123');
  await db.query('INSERT INTO users (id, name, email, password_hash, role, is_active) VALUES (?, ?, ?, ?, "ADMIN", 1)', [adminId, 'Test Admin', 'test-admin@example.local', passHash]);

  // start server on random port
  server = app.listen(0);
  const addr = server.address();
  const port = typeof addr === 'object' ? addr.port : addr;
  baseUrl = `http://127.0.0.1:${port}`;
});

after(async () => {
  if (skipIntegration) return;
  // cleanup tools and admin user
  if (toolId) await db.query('DELETE FROM tools WHERE id = ?', [toolId]);
  if (adminId) await db.query('DELETE FROM users WHERE id = ?', [adminId]);
  if (server) await new Promise((res) => server.close(res));
});

describe('Admin Tools integration (fetch)', () => {
  it('should login as admin and perform CRUD on tools', async () => {
    if (skipIntegration) {
      console.warn('Skipping integration test: DB not available');
      return;
    }

    // login
    const loginResp = await fetch(`${baseUrl}/api/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: 'test-admin@example.local', password: 'admin-pass-123' })
    });
    assert.strictEqual(loginResp.status, 200);
    const loginJson = await loginResp.json();
    assert(loginJson.accessToken, 'accessToken expected');
    const accessToken = loginJson.accessToken;

    // create tool
    const createResp = await fetch(`${baseUrl}/api/admin/tools`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${accessToken}` },
      body: JSON.stringify({ title: 'Integration Tool', url: 'https://example.com', description: 'desc' })
    });
    assert.strictEqual(createResp.status, 201);
    const createJson = await createResp.json();
    assert(createJson.ok === true);
    toolId = createJson.data.id;

    // list tools
    const listResp = await fetch(`${baseUrl}/api/admin/tools`, { headers: { 'Authorization': `Bearer ${accessToken}` } });
    assert.strictEqual(listResp.status, 200);
    const listJson = await listResp.json();
    assert(Array.isArray(listJson.data));
    assert(listJson.data.find(t => t.id === toolId));

    // update tool
    const updateResp = await fetch(`${baseUrl}/api/admin/tools/${toolId}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${accessToken}` },
      body: JSON.stringify({ title: 'Integration Tool Updated' })
    });
    assert.strictEqual(updateResp.status, 200);

    const getResp = await fetch(`${baseUrl}/api/admin/tools/${toolId}`, { headers: { 'Authorization': `Bearer ${accessToken}` } });
    assert.strictEqual(getResp.status, 200);
    const getJson = await getResp.json();
    assert(getJson.data.title === 'Integration Tool Updated');

    // delete tool
    const delResp = await fetch(`${baseUrl}/api/admin/tools/${toolId}`, { method: 'DELETE', headers: { 'Authorization': `Bearer ${accessToken}` } });
    assert.strictEqual(delResp.status, 204);

    // confirm deletion
    const confirmResp = await fetch(`${baseUrl}/api/admin/tools/${toolId}`, { headers: { 'Authorization': `Bearer ${accessToken}` } });
    assert.strictEqual(confirmResp.status, 404);

    toolId = null;
  });
});
