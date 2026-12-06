import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import vm from 'node:vm';
import ts from 'typescript';

// Execute the real auth callbacks with isolated account lookup dependencies.
function setup() {
  const createdAt = '2026-12-06T23:30:00.000Z';
  const lookups = [];
  const exports = {};
  const code = ts.transpileModule(readFileSync(new URL('../src/lib/auth.ts', import.meta.url), 'utf8'), {
    compilerOptions: { module: ts.ModuleKind.CommonJS, esModuleInterop: true },
  }).outputText;
  vm.runInNewContext(code, {
    exports, process: { env: {} }, console,
    require(name) {
      if (name === 'next-auth/providers/credentials') return options => options;
      if (name === './auth-utils') return {
        authenticateUser: async () => ({ id: 'member-1', email: 'test@example.com', username: 'tester', created_at: createdAt, password_hash: 'private' }),
        getUserCreatedAt: async id => { lookups.push(id); return createdAt; },
      };
      throw new Error(`Unexpected dependency: ${name}`);
    },
  });
  return { auth: exports.authOptions, createdAt, lookups };
}

test('login carries database signup date into the public session without password hash', async () => {
  const { auth, createdAt, lookups } = setup();
  const user = await auth.providers[0].authorize({ email: 'test@example.com', password: 'example-password' });
  const token = await auth.callbacks.jwt({ token: {}, user });
  const session = await auth.callbacks.session({ session: { user: {} }, token });
  assert.equal(session.user.createdAt, createdAt);
  assert.equal(session.user.id, 'member-1');
  assert.equal(JSON.stringify({ user, token, session }).includes('password_hash'), false);
  assert.equal(lookups.length, 0);
});

test('an existing session fetches its own signup date once and keeps it on later refreshes', async () => {
  const { auth, createdAt, lookups } = setup();
  const token = await auth.callbacks.jwt({ token: { id: 'member-1' } });
  assert.equal(token.createdAt, createdAt);
  await auth.callbacks.jwt({ token });
  assert.deepEqual(lookups, ['member-1']);
  const session = await auth.callbacks.session({ session: { user: {} }, token });
  assert.equal(session.user.createdAt, createdAt);
});

test('an anonymous token never queries a member record', async () => {
  const { auth, lookups } = setup();
  await auth.callbacks.jwt({ token: {} });
  assert.equal(lookups.length, 0);
});
