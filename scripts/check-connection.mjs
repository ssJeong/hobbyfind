import nextEnv from '@next/env';
import { createClient } from '@supabase/supabase-js';

nextEnv.loadEnvConfig(process.cwd());
const required = ['NEXT_PUBLIC_SUPABASE_URL', 'NEXT_PUBLIC_SUPABASE_ANON_KEY', 'SUPABASE_SERVICE_ROLE_KEY', 'NEXTAUTH_URL', 'NEXTAUTH_SECRET'];
for (const name of required) {
  if (!process.env[name] || /your-|replace-/i.test(process.env[name])) throw new Error(`Missing configuration: ${name}`);
}
if (process.env.NEXTAUTH_SECRET.length < 32) throw new Error('NEXTAUTH_SECRET must contain at least 32 characters');
const url = new URL(process.env.NEXT_PUBLIC_SUPABASE_URL);
if (url.protocol !== 'https:') throw new Error('Supabase requires https');
const options = { auth: { persistSession: false, autoRefreshToken: false } };
const server = createClient(url.href, process.env.SUPABASE_SERVICE_ROLE_KEY, options);
const publicClient = createClient(url.href, process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY, options);
for (const table of ['users', 'bookmarks']) {
  const authorized = await server.from(table).select('id', { head: true, count: 'exact' });
  if (authorized.error) throw new Error(`Server connection to ${table} failed (${authorized.error.code})`);
  const anonymous = await publicClient.from(table).select('id').limit(1);
  if (!anonymous.error || anonymous.error.code !== '42501') throw new Error(`Expected anonymous access denial for ${table}`);
  console.log(`${table}: server access OK, anonymous access denied`);
}
console.log('All five environment variables configured. No secret values printed.');
