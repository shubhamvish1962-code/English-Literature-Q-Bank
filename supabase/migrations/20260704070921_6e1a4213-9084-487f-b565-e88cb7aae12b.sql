
-- Role enum + user_roles table
CREATE TYPE public.app_role AS ENUM ('admin', 'user');

CREATE TABLE public.user_roles (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  role public.app_role NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  UNIQUE (user_id, role)
);

GRANT SELECT ON public.user_roles TO authenticated;
GRANT ALL ON public.user_roles TO service_role;

ALTER TABLE public.user_roles ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view their own roles"
  ON public.user_roles FOR SELECT
  TO authenticated
  USING (auth.uid() = user_id);

-- Security definer role check
CREATE OR REPLACE FUNCTION public.has_role(_user_id UUID, _role public.app_role)
RETURNS BOOLEAN
LANGUAGE SQL
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1 FROM public.user_roles
    WHERE user_id = _user_id AND role = _role
  )
$$;

-- Replace permissive write policies on questions
DROP POLICY IF EXISTS "Authenticated can insert questions" ON public.questions;
DROP POLICY IF EXISTS "Authenticated can update questions" ON public.questions;
DROP POLICY IF EXISTS "Authenticated can delete questions" ON public.questions;

CREATE POLICY "Admins can insert questions"
  ON public.questions FOR INSERT TO authenticated
  WITH CHECK (public.has_role(auth.uid(), 'admin'));
CREATE POLICY "Admins can update questions"
  ON public.questions FOR UPDATE TO authenticated
  USING (public.has_role(auth.uid(), 'admin'))
  WITH CHECK (public.has_role(auth.uid(), 'admin'));
CREATE POLICY "Admins can delete questions"
  ON public.questions FOR DELETE TO authenticated
  USING (public.has_role(auth.uid(), 'admin'));

-- Replace permissive write policies on tags
DROP POLICY IF EXISTS "Authenticated can insert tags" ON public.tags;
DROP POLICY IF EXISTS "Authenticated can update tags" ON public.tags;
DROP POLICY IF EXISTS "Authenticated can delete tags" ON public.tags;

CREATE POLICY "Admins can insert tags"
  ON public.tags FOR INSERT TO authenticated
  WITH CHECK (public.has_role(auth.uid(), 'admin'));
CREATE POLICY "Admins can update tags"
  ON public.tags FOR UPDATE TO authenticated
  USING (public.has_role(auth.uid(), 'admin'))
  WITH CHECK (public.has_role(auth.uid(), 'admin'));
CREATE POLICY "Admins can delete tags"
  ON public.tags FOR DELETE TO authenticated
  USING (public.has_role(auth.uid(), 'admin'));

-- Replace permissive write policies on question_tags
DROP POLICY IF EXISTS "Authenticated can insert question_tags" ON public.question_tags;
DROP POLICY IF EXISTS "Authenticated can delete question_tags" ON public.question_tags;

CREATE POLICY "Admins can insert question_tags"
  ON public.question_tags FOR INSERT TO authenticated
  WITH CHECK (public.has_role(auth.uid(), 'admin'));
CREATE POLICY "Admins can delete question_tags"
  ON public.question_tags FOR DELETE TO authenticated
  USING (public.has_role(auth.uid(), 'admin'));
