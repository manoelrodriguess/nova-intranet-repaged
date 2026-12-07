import assert from 'assert';
import { describe, it, before, after } from 'node:test';
import app from '../src/app.js';
import { db } from '../src/config/db.js';
import { newId } from '../src/utils/id.js';
import { hashPassword } from '../src/utils/password.js';

let adminId;
let createdUserId;
let server;
let baseUrl;
let skipIntegration = false;

const TEST_SECTOR = 'SETOR_TESTE_ADMIN_USERS';

before(async () => {
  try {
    await db.query('SELECT 1');
  } catch (err) {
    console.warn('Skipping integration tests: DB not available or misconfigured.', err.message || err);
    skipIntegration = true;
    return;
  }

  adminId = newId();
  const passHash = await hashPassword('admin-pass-123');
  await db.query(
    'INSERT INTO users (id, name, email, password_hash, role, is_active) VALUES (?, ?, ?, ?, "ADMIN", 1)',
    [adminId, 'Test Admin Users', 'test-admin-users@example.local', passHash]
  );

  server = app.listen(0);
  const addr = server.address();
  const port = typeof addr === 'object' ? addr.port : addr;
  baseUrl = `http://127.0.0.1:${port}`;
});

after(async () => {
  if (skipIntegration) return;
  if (createdUserId) await db.query('DELETE FROM users WHERE id = ?', [createdUserId]);
  await db.query('DELETE FROM sectors WHERE name = ?', [TEST_SECTOR]);
  if (adminId) await db.query('DELETE FROM users WHERE id = ?', [adminId]);
  if (server) await new Promise((res) => server.close(res));
});

describe('Admin Users integration (sector persistence)', () => {
  it('should persist and return sector_name when creating a user with a new sector', async () => {
    if (skipIntegration) {
      console.warn('Skipping integration test: DB not available');
      return;
    }

    const loginResp = await fetch(`${baseUrl}/api/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: 'test-admin-users@example.local', password: 'admin-pass-123' })
    });
    assert.strictEqual(loginResp.status, 200);
    const loginJson = await loginResp.json();
    assert(loginJson.accessToken, 'accessToken expected');
    const accessToken = loginJson.accessToken;

    const createResp = await fetch(`${baseUrl}/api/admin/users`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${accessToken}` },
      body: JSON.stringify({
        name: 'Usuário Teste Setor',
        chapa: 'setor-admin-test',
        password: '123456',
        role: 'ADMIN',
        sector_name: TEST_SECTOR,
      })
    });

    assert.strictEqual(createResp.status, 201);
    const createJson = await createResp.json();
    assert.strictEqual(createJson.ok, true);
    createdUserId = createJson.data.id;

    const getResp = await fetch(`${baseUrl}/api/admin/users/${createdUserId}`, {
      headers: { 'Authorization': `Bearer ${accessToken}` }
    });
    assert.strictEqual(getResp.status, 200);
    const getJson = await getResp.json();

    assert.strictEqual(getJson.data.sector_name, TEST_SECTOR);
  });
});
