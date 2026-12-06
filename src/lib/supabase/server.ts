import 'server-only';
import { createClient as createSupabaseClient } from '@supabase/supabase-js';
// NextAuth owns sessions. No browser cookies on the privileged client.
export async function createClient() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!url || !key || !process.env.NEXTAUTH_SECRET) throw new Error('서버 연결 설정이 필요합니다. 관리자에게 문의해주세요.');
  return createSupabaseClient(url, key, { auth: { persistSession: false, autoRefreshToken: false, detectSessionInUrl: false } });
}
