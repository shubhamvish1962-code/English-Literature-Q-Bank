
CREATE EXTENSION IF NOT EXISTS pg_trgm;

CREATE TYPE public.tag_category AS ENUM ('author', 'period', 'genre', 'theory', 'device', 'other');

CREATE TABLE public.questions (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  question_text TEXT NOT NULL,
  option_a TEXT NOT NULL,
  option_b TEXT NOT NULL,
  option_c TEXT NOT NULL,
  option_d TEXT NOT NULL,
  correct_answer CHAR(1) NOT NULL CHECK (correct_answer IN ('A','B','C','D')),
  year INTEGER NOT NULL,
  session TEXT,
  paper TEXT DEFAULT 'Paper 2',
  source_note TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

GRANT SELECT, INSERT, UPDATE, DELETE ON public.questions TO authenticated;
GRANT ALL ON public.questions TO service_role;
ALTER TABLE public.questions ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Authenticated can read questions" ON public.questions FOR SELECT TO authenticated USING (true);
CREATE POLICY "Authenticated can insert questions" ON public.questions FOR INSERT TO authenticated WITH CHECK (true);
CREATE POLICY "Authenticated can update questions" ON public.questions FOR UPDATE TO authenticated USING (true) WITH CHECK (true);
CREATE POLICY "Authenticated can delete questions" ON public.questions FOR DELETE TO authenticated USING (true);

CREATE INDEX questions_text_trgm_idx ON public.questions USING gin (question_text gin_trgm_ops);
CREATE INDEX questions_year_idx ON public.questions (year);
CREATE INDEX questions_session_idx ON public.questions (session);

CREATE TABLE public.tags (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  name TEXT NOT NULL UNIQUE,
  category public.tag_category NOT NULL DEFAULT 'other',
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

GRANT SELECT, INSERT, UPDATE, DELETE ON public.tags TO authenticated;
GRANT ALL ON public.tags TO service_role;
ALTER TABLE public.tags ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Authenticated can read tags" ON public.tags FOR SELECT TO authenticated USING (true);
CREATE POLICY "Authenticated can insert tags" ON public.tags FOR INSERT TO authenticated WITH CHECK (true);
CREATE POLICY "Authenticated can update tags" ON public.tags FOR UPDATE TO authenticated USING (true) WITH CHECK (true);
CREATE POLICY "Authenticated can delete tags" ON public.tags FOR DELETE TO authenticated USING (true);

CREATE INDEX tags_name_trgm_idx ON public.tags USING gin (name gin_trgm_ops);
CREATE INDEX tags_category_idx ON public.tags (category);

CREATE TABLE public.question_tags (
  question_id UUID NOT NULL REFERENCES public.questions(id) ON DELETE CASCADE,
  tag_id UUID NOT NULL REFERENCES public.tags(id) ON DELETE CASCADE,
  PRIMARY KEY (question_id, tag_id)
);

GRANT SELECT, INSERT, UPDATE, DELETE ON public.question_tags TO authenticated;
GRANT ALL ON public.question_tags TO service_role;
ALTER TABLE public.question_tags ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Authenticated can read question_tags" ON public.question_tags FOR SELECT TO authenticated USING (true);
CREATE POLICY "Authenticated can insert question_tags" ON public.question_tags FOR INSERT TO authenticated WITH CHECK (true);
CREATE POLICY "Authenticated can delete question_tags" ON public.question_tags FOR DELETE TO authenticated USING (true);

CREATE INDEX question_tags_tag_idx ON public.question_tags (tag_id);
