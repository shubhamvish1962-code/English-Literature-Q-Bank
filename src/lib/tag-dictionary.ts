// Curated dictionary for deterministic tag matching. Grows over time.
// Categories: author | period | genre | theory | device | other

export type TagCategory = "author" | "period" | "genre" | "theory" | "device" | "other";

export interface DictionaryEntry {
  name: string;
  category: TagCategory;
  // Aliases (case-insensitive substrings) that should also match this tag.
  aliases?: string[];
}

export const TAG_DICTIONARY: DictionaryEntry[] = [
  // ----- Authors (a starter set — grows as PDFs come in) -----
  { name: "William Shakespeare", category: "author", aliases: ["shakespeare"] },
  { name: "Geoffrey Chaucer", category: "author", aliases: ["chaucer"] },
  { name: "John Milton", category: "author", aliases: ["milton"] },
  { name: "John Donne", category: "author", aliases: ["donne"] },
  { name: "Alexander Pope", category: "author", aliases: ["pope"] },
  { name: "Samuel Johnson", category: "author", aliases: ["dr. johnson", "samuel johnson"] },
  { name: "William Wordsworth", category: "author", aliases: ["wordsworth"] },
  { name: "Samuel Taylor Coleridge", category: "author", aliases: ["coleridge"] },
  { name: "P. B. Shelley", category: "author", aliases: ["shelley", "percy shelley"] },
  { name: "John Keats", category: "author", aliases: ["keats"] },
  { name: "Lord Byron", category: "author", aliases: ["byron"] },
  { name: "William Blake", category: "author", aliases: ["blake"] },
  { name: "Jane Austen", category: "author", aliases: ["austen"] },
  { name: "Charles Dickens", category: "author", aliases: ["dickens"] },
  { name: "George Eliot", category: "author", aliases: ["george eliot"] },
  { name: "Thomas Hardy", category: "author", aliases: ["hardy"] },
  { name: "Alfred Tennyson", category: "author", aliases: ["tennyson"] },
  { name: "Robert Browning", category: "author", aliases: ["browning"] },
  { name: "Matthew Arnold", category: "author", aliases: ["matthew arnold"] },
  { name: "Oscar Wilde", category: "author", aliases: ["wilde"] },
  { name: "W. B. Yeats", category: "author", aliases: ["yeats"] },
  { name: "T. S. Eliot", category: "author", aliases: ["t.s. eliot", "ts eliot", "eliot"] },
  { name: "Ezra Pound", category: "author", aliases: ["pound"] },
  { name: "James Joyce", category: "author", aliases: ["joyce"] },
  { name: "Virginia Woolf", category: "author", aliases: ["woolf"] },
  { name: "D. H. Lawrence", category: "author", aliases: ["d.h. lawrence", "lawrence"] },
  { name: "W. H. Auden", category: "author", aliases: ["auden"] },
  { name: "Samuel Beckett", category: "author", aliases: ["beckett"] },
  { name: "Harold Pinter", category: "author", aliases: ["pinter"] },
  { name: "George Bernard Shaw", category: "author", aliases: ["shaw", "bernard shaw"] },
  { name: "Joseph Conrad", category: "author", aliases: ["conrad"] },
  { name: "E. M. Forster", category: "author", aliases: ["forster"] },
  { name: "Salman Rushdie", category: "author", aliases: ["rushdie"] },
  { name: "V. S. Naipaul", category: "author", aliases: ["naipaul"] },
  { name: "Chinua Achebe", category: "author", aliases: ["achebe"] },
  { name: "R. K. Narayan", category: "author", aliases: ["narayan"] },
  { name: "Raja Rao", category: "author", aliases: ["raja rao"] },
  { name: "Mulk Raj Anand", category: "author", aliases: ["mulk raj anand"] },
  { name: "Nissim Ezekiel", category: "author", aliases: ["ezekiel"] },
  { name: "A. K. Ramanujan", category: "author", aliases: ["ramanujan"] },
  { name: "Kamala Das", category: "author", aliases: ["kamala das"] },
  { name: "Arundhati Roy", category: "author", aliases: ["arundhati roy"] },
  { name: "Amitav Ghosh", category: "author", aliases: ["amitav ghosh"] },
  { name: "Rabindranath Tagore", category: "author", aliases: ["tagore"] },
  { name: "Sri Aurobindo", category: "author", aliases: ["aurobindo"] },
  { name: "Toru Dutt", category: "author", aliases: ["toru dutt"] },
  { name: "Henrik Ibsen", category: "author", aliases: ["ibsen"] },
  { name: "Anton Chekhov", category: "author", aliases: ["chekhov"] },
  { name: "Sylvia Plath", category: "author", aliases: ["plath"] },
  { name: "Ted Hughes", category: "author", aliases: ["ted hughes"] },
  { name: "Seamus Heaney", category: "author", aliases: ["heaney"] },
  { name: "Philip Larkin", category: "author", aliases: ["larkin"] },
  { name: "Toni Morrison", category: "author", aliases: ["morrison"] },
  { name: "Ernest Hemingway", category: "author", aliases: ["hemingway"] },
  { name: "William Faulkner", category: "author", aliases: ["faulkner"] },
  { name: "Herman Melville", category: "author", aliases: ["melville"] },
  { name: "Nathaniel Hawthorne", category: "author", aliases: ["hawthorne"] },
  { name: "Walt Whitman", category: "author", aliases: ["whitman"] },
  { name: "Emily Dickinson", category: "author", aliases: ["dickinson"] },
  { name: "Edgar Allan Poe", category: "author", aliases: ["poe"] },
  { name: "Henry James", category: "author", aliases: ["henry james"] },
  { name: "Ralph Waldo Emerson", category: "author", aliases: ["emerson"] },
  { name: "Henry David Thoreau", category: "author", aliases: ["thoreau"] },
  { name: "Edmund Spenser", category: "author", aliases: ["spenser"] },
  { name: "Christopher Marlowe", category: "author", aliases: ["marlowe"] },
  { name: "Ben Jonson", category: "author", aliases: ["ben jonson"] },
  { name: "John Dryden", category: "author", aliases: ["dryden"] },
  { name: "Jonathan Swift", category: "author", aliases: ["swift"] },
  { name: "Daniel Defoe", category: "author", aliases: ["defoe"] },
  { name: "Henry Fielding", category: "author", aliases: ["fielding"] },
  { name: "Samuel Richardson", category: "author", aliases: ["richardson"] },
  { name: "Laurence Sterne", category: "author", aliases: ["sterne"] },
  { name: "Mary Shelley", category: "author", aliases: ["mary shelley", "frankenstein"] },
  { name: "Charlotte Brontë", category: "author", aliases: ["charlotte bronte", "charlotte brontë"] },
  { name: "Emily Brontë", category: "author", aliases: ["emily bronte", "emily brontë", "wuthering heights"] },

  // ----- Periods / Movements -----
  { name: "Old English", category: "period", aliases: ["anglo-saxon", "anglo saxon"] },
  { name: "Middle English", category: "period" },
  { name: "Renaissance", category: "period", aliases: ["elizabethan"] },
  { name: "Jacobean", category: "period" },
  { name: "Metaphysical", category: "period", aliases: ["metaphysical poets"] },
  { name: "Restoration", category: "period" },
  { name: "Neoclassical", category: "period", aliases: ["augustan"] },
  { name: "Romantic", category: "period", aliases: ["romanticism"] },
  { name: "Victorian", category: "period" },
  { name: "Pre-Raphaelite", category: "period", aliases: ["pre raphaelite", "pre-raphaelite"] },
  { name: "Modernist", category: "period", aliases: ["modernism"] },
  { name: "Postmodernist", category: "period", aliases: ["postmodernism", "postmodern"] },
  { name: "Postcolonial", category: "period", aliases: ["post-colonial", "postcolonialism"] },
  { name: "Contemporary", category: "period" },

  // ----- Genres -----
  { name: "Drama", category: "genre", aliases: ["play", "tragedy", "comedy"] },
  { name: "Poetry", category: "genre", aliases: ["poem", "sonnet", "ode", "elegy", "ballad"] },
  { name: "Novel", category: "genre", aliases: ["novella"] },
  { name: "Short Story", category: "genre", aliases: ["short story"] },
  { name: "Essay", category: "genre" },
  { name: "Autobiography", category: "genre", aliases: ["memoir"] },
  { name: "Criticism", category: "genre", aliases: ["literary criticism"] },
  { name: "Epic", category: "genre" },

  // ----- Theory / Theorists -----
  { name: "Jacques Derrida", category: "theory", aliases: ["derrida", "deconstruction"] },
  { name: "Edward Said", category: "theory", aliases: ["said", "orientalism"] },
  { name: "Mikhail Bakhtin", category: "theory", aliases: ["bakhtin", "dialogic", "carnivalesque", "heteroglossia"] },
  { name: "Roland Barthes", category: "theory", aliases: ["barthes"] },
  { name: "Michel Foucault", category: "theory", aliases: ["foucault"] },
  { name: "Jacques Lacan", category: "theory", aliases: ["lacan"] },
  { name: "Sigmund Freud", category: "theory", aliases: ["freud", "psychoanalysis"] },
  { name: "Carl Jung", category: "theory", aliases: ["jung", "archetype"] },
  { name: "Northrop Frye", category: "theory", aliases: ["frye"] },
  { name: "F. R. Leavis", category: "theory", aliases: ["leavis"] },
  { name: "I. A. Richards", category: "theory", aliases: ["i.a. richards", "richards"] },
  { name: "Cleanth Brooks", category: "theory", aliases: ["cleanth brooks"] },
  { name: "Gayatri Spivak", category: "theory", aliases: ["spivak", "subaltern"] },
  { name: "Homi Bhabha", category: "theory", aliases: ["bhabha", "hybridity", "mimicry"] },
  { name: "Judith Butler", category: "theory", aliases: ["butler"] },
  { name: "Elaine Showalter", category: "theory", aliases: ["showalter", "gynocriticism"] },
  { name: "Hélène Cixous", category: "theory", aliases: ["cixous", "ecriture feminine"] },
  { name: "Formalism", category: "theory", aliases: ["russian formalism"] },
  { name: "New Criticism", category: "theory", aliases: ["new criticism"] },
  { name: "Structuralism", category: "theory" },
  { name: "Post-Structuralism", category: "theory", aliases: ["poststructuralism", "post-structuralism"] },
  { name: "Marxist Criticism", category: "theory", aliases: ["marxism", "marxist"] },
  { name: "Feminist Criticism", category: "theory", aliases: ["feminism", "feminist"] },
  { name: "Queer Theory", category: "theory", aliases: ["queer theory"] },
  { name: "Ecocriticism", category: "theory", aliases: ["ecocritical"] },
  { name: "Reader-Response", category: "theory", aliases: ["reader response", "reception theory"] },
  { name: "New Historicism", category: "theory", aliases: ["new historicist"] },
  { name: "Cultural Materialism", category: "theory" },

  // ----- Devices / Terms -----
  { name: "Metaphor", category: "device" },
  { name: "Simile", category: "device" },
  { name: "Irony", category: "device" },
  { name: "Allegory", category: "device" },
  { name: "Symbolism", category: "device" },
  { name: "Alliteration", category: "device" },
  { name: "Assonance", category: "device" },
  { name: "Onomatopoeia", category: "device" },
  { name: "Personification", category: "device" },
  { name: "Hyperbole", category: "device" },
  { name: "Oxymoron", category: "device" },
  { name: "Paradox", category: "device" },
  { name: "Synecdoche", category: "device" },
  { name: "Metonymy", category: "device" },
  { name: "Bildungsroman", category: "device" },
  { name: "Stream of Consciousness", category: "device", aliases: ["stream-of-consciousness"] },
  { name: "Iambic Pentameter", category: "device" },
  { name: "Blank Verse", category: "device" },
  { name: "Free Verse", category: "device" },
  { name: "Sonnet Form", category: "device", aliases: ["petrarchan sonnet", "shakespearean sonnet"] },
  { name: "Dramatic Monologue", category: "device", aliases: ["dramatic monologue"] },
  { name: "Pastoral", category: "device" },
  { name: "Epiphany", category: "device" },
  { name: "Objective Correlative", category: "device" },
];

/**
 * Deterministically extract tag matches from a piece of text.
 * Matches whole-word aliases only; ignores case; returns unique tags.
 */
export function extractDictionaryTags(text: string): DictionaryEntry[] {
  const lower = text.toLowerCase();
  const hits = new Map<string, DictionaryEntry>();
  for (const entry of TAG_DICTIONARY) {
    const needles = [entry.name.toLowerCase(), ...(entry.aliases ?? []).map((a) => a.toLowerCase())];
    for (const needle of needles) {
      const pattern = new RegExp(`(^|[^a-z0-9])${escapeRegex(needle)}([^a-z0-9]|$)`, "i");
      if (pattern.test(lower)) {
        hits.set(entry.name, entry);
        break;
      }
    }
  }
  return [...hits.values()];
}

function escapeRegex(s: string): string {
  return s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}
