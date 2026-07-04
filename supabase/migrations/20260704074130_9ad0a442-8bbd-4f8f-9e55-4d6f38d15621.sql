
DELETE FROM public.question_tags WHERE question_id IN (SELECT id FROM public.questions WHERE source_note = 'TEST_SEED');
DELETE FROM public.questions WHERE source_note = 'TEST_SEED';
DELETE FROM public.tags WHERE name IN ('Oscar Wilde','Modernism','Bildungsroman','Drama');
