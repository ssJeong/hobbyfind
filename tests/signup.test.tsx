// @vitest-environment node
import { beforeEach, afterEach, expect, it, vi } from 'vitest';
import { NextRequest } from 'next/server';
import { POST } from '@/app/api/auth/signup/route';
import { createUser } from '@/lib/auth-utils';
vi.mock('@/lib/auth-utils', () => ({ createUser: vi.fn(), authenticateUser: vi.fn() }));
beforeEach(() => { vi.stubEnv('NEXTAUTH_URL', 'http://localhost:3000'); vi.mocked(createUser).mockReset(); });
afterEach(() => vi.unstubAllEnvs());
const request = (body: unknown) => new NextRequest('http://localhost:3000/api/auth/signup', { method: 'POST', headers: { origin: 'http://localhost:3000', 'content-type': 'application/json' }, body: JSON.stringify(body) });
it('returns structured validation errors without creating an invalid account', async () => {
  const result = await POST(request({ email: 'bad-email', username: 'a', password: 'short' }));
  expect(result.status).toBe(400);
  expect((await result.json()).errors).toHaveLength(3);
  expect(createUser).not.toHaveBeenCalled();
});
it('rejects passwords longer than the bcrypt byte limit', async () => {
  const result = await POST(request({ email: 'test@example.com', username: 'tester', password: '가'.repeat(25) }));
  expect(result.status).toBe(400);
  expect(createUser).not.toHaveBeenCalled();
});
it('normalizes email and never returns the password hash', async () => {
  vi.mocked(createUser).mockResolvedValue({ id: 'test', email: 'test@example.com', username: 'tester', password_hash: 'private-hash', created_at: '2026-01-01', updated_at: '2026-01-01' });
  const result = await POST(request({ email: ' Test@Example.com ', username: 'tester', password: 'LongPassword123' }));
  expect(result.status).toBe(201);
  expect(createUser).toHaveBeenCalledWith({ email: 'test@example.com', username: 'tester', password: 'LongPassword123' });
  expect((await result.json()).user).not.toHaveProperty('password_hash');
});
