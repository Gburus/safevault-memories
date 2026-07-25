-- Types
CREATE TYPE public.album_role AS ENUM ('viewer', 'contributor');
CREATE TYPE public.invitation_status AS ENUM ('pending', 'accepted', 'revoked', 'expired');

-- Shared updated_at helper
CREATE OR REPLACE FUNCTION public.set_updated_at()
RETURNS TRIGGER
LANGUAGE plpgsql
SET search_path = public
AS $$ BEGIN NEW.updated_at = now(); RETURN NEW; END; $$;

-- PROFILES
CREATE TABLE public.profiles (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  display_name TEXT,
  avatar_url TEXT,
  plan TEXT NOT NULL DEFAULT 'Free',
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
GRANT SELECT, INSERT, UPDATE ON public.profiles TO authenticated;
GRANT ALL ON public.profiles TO service_role;
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Users can view their own profile" ON public.profiles FOR SELECT TO authenticated USING (id = auth.uid());
CREATE POLICY "Users can create their own profile" ON public.profiles FOR INSERT TO authenticated WITH CHECK (id = auth.uid());
CREATE POLICY "Users can update their own profile" ON public.profiles FOR UPDATE TO authenticated USING (id = auth.uid()) WITH CHECK (id = auth.uid());
CREATE TRIGGER profiles_updated_at BEFORE UPDATE ON public.profiles FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  INSERT INTO public.profiles (id, display_name, avatar_url)
  VALUES (
    NEW.id,
    COALESCE(NEW.raw_user_meta_data ->> 'display_name', NEW.raw_user_meta_data ->> 'full_name', split_part(NEW.email, '@', 1)),
    NEW.raw_user_meta_data ->> 'avatar_url'
  )
  ON CONFLICT (id) DO NOTHING;
  RETURN NEW;
END;
$$;
CREATE TRIGGER on_auth_user_created AFTER INSERT ON auth.users FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();

-- ALBUMS
CREATE TABLE public.albums (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  owner_id UUID NOT NULL DEFAULT auth.uid() REFERENCES auth.users(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  is_shared BOOLEAN NOT NULL DEFAULT false,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.albums TO authenticated;
GRANT ALL ON public.albums TO service_role;
ALTER TABLE public.albums ENABLE ROW LEVEL SECURITY;
CREATE TRIGGER albums_updated_at BEFORE UPDATE ON public.albums FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

-- ALBUM MEMBERS
CREATE TABLE public.album_members (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  album_id UUID NOT NULL REFERENCES public.albums(id) ON DELETE CASCADE,
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  role public.album_role NOT NULL DEFAULT 'viewer',
  invited_email TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  UNIQUE (album_id, user_id)
);
GRANT SELECT, DELETE ON public.album_members TO authenticated;
GRANT ALL ON public.album_members TO service_role;
ALTER TABLE public.album_members ENABLE ROW LEVEL SECURITY;

-- Access helpers (SECURITY DEFINER to avoid recursive RLS)
CREATE OR REPLACE FUNCTION public.is_album_member(_album_id UUID, _user_id UUID)
RETURNS BOOLEAN LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$
  SELECT EXISTS (SELECT 1 FROM public.album_members m WHERE m.album_id = _album_id AND m.user_id = _user_id);
$$;

CREATE OR REPLACE FUNCTION public.is_album_owner(_album_id UUID, _user_id UUID)
RETURNS BOOLEAN LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$
  SELECT EXISTS (SELECT 1 FROM public.albums a WHERE a.id = _album_id AND a.owner_id = _user_id);
$$;

CREATE OR REPLACE FUNCTION public.can_view_album(_album_id UUID, _user_id UUID)
RETURNS BOOLEAN LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$
  SELECT public.is_album_owner(_album_id, _user_id) OR public.is_album_member(_album_id, _user_id);
$$;

CREATE OR REPLACE FUNCTION public.can_contribute_album(_album_id UUID, _user_id UUID)
RETURNS BOOLEAN LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$
  SELECT public.is_album_owner(_album_id, _user_id)
    OR EXISTS (SELECT 1 FROM public.album_members m WHERE m.album_id = _album_id AND m.user_id = _user_id AND m.role = 'contributor');
$$;

CREATE POLICY "Owners and members can view albums" ON public.albums FOR SELECT TO authenticated USING (owner_id = auth.uid() OR public.is_album_member(id, auth.uid()));
CREATE POLICY "Users can create their own albums" ON public.albums FOR INSERT TO authenticated WITH CHECK (owner_id = auth.uid());
CREATE POLICY "Owners can update their albums" ON public.albums FOR UPDATE TO authenticated USING (owner_id = auth.uid()) WITH CHECK (owner_id = auth.uid());
CREATE POLICY "Owners can delete their albums" ON public.albums FOR DELETE TO authenticated USING (owner_id = auth.uid());

CREATE POLICY "Album participants can view members" ON public.album_members FOR SELECT TO authenticated USING (user_id = auth.uid() OR public.can_view_album(album_id, auth.uid()));
CREATE POLICY "Owners can remove members and members can leave" ON public.album_members FOR DELETE TO authenticated USING (user_id = auth.uid() OR public.is_album_owner(album_id, auth.uid()));

-- ALBUM INVITATIONS
CREATE TABLE public.album_invitations (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  album_id UUID NOT NULL REFERENCES public.albums(id) ON DELETE CASCADE,
  created_by UUID NOT NULL DEFAULT auth.uid() REFERENCES auth.users(id) ON DELETE CASCADE,
  token TEXT NOT NULL UNIQUE DEFAULT encode(gen_random_bytes(18), 'hex'),
  email TEXT,
  role public.album_role NOT NULL DEFAULT 'viewer',
  status public.invitation_status NOT NULL DEFAULT 'pending',
  expires_at TIMESTAMPTZ NOT NULL DEFAULT (now() + INTERVAL '14 days'),
  accepted_by UUID REFERENCES auth.users(id) ON DELETE SET NULL,
  accepted_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.album_invitations TO authenticated;
GRANT ALL ON public.album_invitations TO service_role;
ALTER TABLE public.album_invitations ENABLE ROW LEVEL SECURITY;
CREATE TRIGGER album_invitations_updated_at BEFORE UPDATE ON public.album_invitations FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

CREATE POLICY "Owners can view album invitations" ON public.album_invitations FOR SELECT TO authenticated USING (public.is_album_owner(album_id, auth.uid()));
CREATE POLICY "Owners can create album invitations" ON public.album_invitations FOR INSERT TO authenticated WITH CHECK (public.is_album_owner(album_id, auth.uid()) AND created_by = auth.uid());
CREATE POLICY "Owners can update album invitations" ON public.album_invitations FOR UPDATE TO authenticated USING (public.is_album_owner(album_id, auth.uid())) WITH CHECK (public.is_album_owner(album_id, auth.uid()));
CREATE POLICY "Owners can delete album invitations" ON public.album_invitations FOR DELETE TO authenticated USING (public.is_album_owner(album_id, auth.uid()));

-- PHOTOS
CREATE TABLE public.photos (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  owner_id UUID NOT NULL DEFAULT auth.uid() REFERENCES auth.users(id) ON DELETE CASCADE,
  album_id UUID REFERENCES public.albums(id) ON DELETE SET NULL,
  title TEXT NOT NULL,
  data_url TEXT NOT NULL,
  size_bytes BIGINT NOT NULL DEFAULT 0,
  resolution TEXT,
  favorite BOOLEAN NOT NULL DEFAULT false,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.photos TO authenticated;
GRANT ALL ON public.photos TO service_role;
ALTER TABLE public.photos ENABLE ROW LEVEL SECURITY;
CREATE TRIGGER photos_updated_at BEFORE UPDATE ON public.photos FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();
CREATE INDEX photos_owner_idx ON public.photos (owner_id);
CREATE INDEX photos_album_idx ON public.photos (album_id);

CREATE POLICY "Owners and album members can view photos" ON public.photos FOR SELECT TO authenticated
  USING (owner_id = auth.uid() OR (album_id IS NOT NULL AND public.can_view_album(album_id, auth.uid())));
CREATE POLICY "Users can add their own photos" ON public.photos FOR INSERT TO authenticated
  WITH CHECK (owner_id = auth.uid() AND (album_id IS NULL OR public.can_contribute_album(album_id, auth.uid())));
CREATE POLICY "Users can update their own photos" ON public.photos FOR UPDATE TO authenticated
  USING (owner_id = auth.uid())
  WITH CHECK (owner_id = auth.uid() AND (album_id IS NULL OR public.can_contribute_album(album_id, auth.uid())));
CREATE POLICY "Users can delete their own photos" ON public.photos FOR DELETE TO authenticated USING (owner_id = auth.uid());

-- ACTIVITIES
CREATE TABLE public.activities (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL DEFAULT auth.uid() REFERENCES auth.users(id) ON DELETE CASCADE,
  action TEXT NOT NULL,
  detail TEXT NOT NULL DEFAULT '',
  icon TEXT NOT NULL DEFAULT 'shield',
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
GRANT SELECT, INSERT, DELETE ON public.activities TO authenticated;
GRANT ALL ON public.activities TO service_role;
ALTER TABLE public.activities ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Users can view their own activity" ON public.activities FOR SELECT TO authenticated USING (user_id = auth.uid());
CREATE POLICY "Users can log their own activity" ON public.activities FOR INSERT TO authenticated WITH CHECK (user_id = auth.uid());
CREATE POLICY "Users can delete their own activity" ON public.activities FOR DELETE TO authenticated USING (user_id = auth.uid());