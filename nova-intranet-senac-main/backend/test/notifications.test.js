import assert from 'node:assert/strict';
import { test } from 'node:test';
import { db } from '../src/config/db.js';
import { home } from '../src/controllers/dashboard.controller.js';
import { listNotifications } from '../src/controllers/notifications.controller.js';

test('notification queries restrict administrative records before applying the limit', async (t) => {
  const query = t.mock.method(db, 'query', async () => [[]]);
  const res = { set() {}, json(data) { return data; } };

  for (const role of ['admin', 'user']) {
    await listNotifications({ user: { role } }, res);
    const [sql] = query.mock.calls.at(-1).arguments;
    if (role === 'admin') {
      assert.doesNotMatch(sql, /admin_only/);
    } else {
      assert.match(sql, /AND admin_only = 0\s+ORDER BY/);
    }
  }

  await home({}, res);
  const [sql] = query.mock.calls.at(-1).arguments;
  assert.match(sql, /FROM notifications\s+WHERE admin_only = 0\s+ORDER BY/);
});
