
## What we're building

A private, mobile-friendly web app to search and browse UGC NET English Literature MCQs extracted from your PDFs (2004–2025), with fuzzy search, tag browsing, chronology view, and rich filters.

## Build order

**1. Backend (Lovable Cloud)**
- Enable Lovable Cloud (Supabase under the hood).
- Email/password auth (private — only you sign in). No profile table needed; a single-user app.
- Tables:
  - `questions` — id, question_text, option_a–d, correct_answer, year, session, paper, created_at.
  - `tags` — id, name (unique), category (author | period | genre | theory | device | other).
  - `question_tags` — question_id, tag_id (many-to-many join).
- Full-text search index on `question_text` + a `pg_trgm` index for fuzzy/partial matching ("Shakespear" → "Shakespeare").
- RLS: only authenticated users can read/write.

**2. PDF ingestion (I do this in chat)**
When you send PDFs, I:
- Parse each PDF with the document tool → extract questions, options, correct answers, infer year/session/paper from headers.
- Tag hybrid: first pass = dictionary matching against a curated list of authors, periods, genres, theories, devices (deterministic, grounded in the PDF text); second pass = AI extracts additional named entities/topics that literally appear in the question text (no invention).
- Bulk-insert into `questions` + `tags` + `question_tags` via the DB tools.

**3. Frontend routes**
- `/auth` — sign in.
- `/` (protected) — search bar + results.
  - Card layout per question: question text, A/B/C/D options with correct one highlighted, year + session + paper badges.
  - Sort toggle: oldest ↔ newest.
  - Fuzzy search via `pg_trgm` similarity + full-text fallback.
- `/tags` — all tags grouped by category (Authors, Periods, Genres, Theories, Devices). Click a tag → filtered list.
- `/tag/$name` — every question under that tag.
- `/chronology` — for the current search/tag, a timeline showing years/sessions it appeared in, with counts.
- Filter panel (on `/` and `/tag/$name`): year range slider, session multi-select, paper, tag category.

**4. Design**
- Clean serif for question text (Lora or similar) + sans-serif UI (Inter). Generous line-height, high contrast, neutral palette with one accent color for the correct answer.
- Card-based, single column on mobile, comfortable max-width on desktop.
- No decorative flourishes — legibility first.

## Technical notes

- Stack: TanStack Start + Supabase, per the template.
- Search: server function `searchQuestions({ q, filters, sort })` that runs `SELECT ... WHERE question_text ILIKE || similarity(question_text, q) > 0.2 OR EXISTS (tag join with trigram match on tag name)`, joined to tags.
- All fetching via TanStack Query with `ensureQueryData` in loaders.
- Tag dictionary lives in `src/lib/tag-dictionary.ts` so we can grow it as new PDFs arrive.
- Nothing about answers is AI-generated — correct answers come only from the PDF.

## What I need from you next

After you approve this plan:
1. I'll scaffold Cloud + auth + schema + the frontend shell with an empty state.
2. Then upload your first batch of PDFs in chat and I'll parse + insert them.
