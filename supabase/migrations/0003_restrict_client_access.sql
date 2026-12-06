-- NextAuth validates identity in server routes. Public clients cannot query these tables.
DROP POLICY IF EXISTS "Users can view their own profile" ON public.users;
DROP POLICY IF EXISTS "Users can update their own profile" ON public.users;
DROP POLICY IF EXISTS "Users can view their own bookmarks" ON public.bookmarks;
DROP POLICY IF EXISTS "Users can insert their own bookmarks" ON public.bookmarks;
DROP POLICY IF EXISTS "Users can delete their own bookmarks" ON public.bookmarks;
REVOKE ALL ON public.users, public.bookmarks FROM anon, authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.users, public.bookmarks TO service_role;
CREATE UNIQUE INDEX IF NOT EXISTS users_email_normalized_unique ON public.users (lower(email));
ALTER TABLE public.users ADD CONSTRAINT users_email_normalized CHECK (email = lower(trim(email)));
