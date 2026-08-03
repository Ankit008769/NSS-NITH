-- Full-text search indexes.
--
-- Expression indexes rather than generated tsvector columns: `to_tsvector` with
-- an explicit regconfig is IMMUTABLE, so Postgres can index the expression
-- directly. That keeps the search definition in one place (this file plus the
-- matching query) instead of split across a column, a trigger and a query.
--
-- 'english' throughout. Hindi content is Phase 7; it will need its own indexes
-- using the 'simple' configuration, because Postgres ships no Hindi stemmer and
-- English stemming would mangle Devanagari.

-- `array_to_string` is declared STABLE, not IMMUTABLE, because in general the
-- output depends on the element type's output function. For `text[]` that is not
-- true — the values are already text — so this wrapper asserts what is actually
-- the case and lets the array columns be indexed.
CREATE OR REPLACE FUNCTION nss_text_array_join(text[])
RETURNS text
LANGUAGE sql
IMMUTABLE
PARALLEL SAFE
AS $$ SELECT coalesce(array_to_string($1, ' '), '') $$;

CREATE INDEX IF NOT EXISTS "Notice_search_idx" ON "Notice"
USING GIN (to_tsvector('english',
  coalesce(title, '') || ' ' || coalesce(summary, '') || ' ' ||
  nss_text_array_join(body)));

CREATE INDEX IF NOT EXISTS "Event_search_idx" ON "Event"
USING GIN (to_tsvector('english',
  coalesce(title, '') || ' ' || coalesce(summary, '') || ' ' ||
  coalesce(venue, '') || ' ' || nss_text_array_join(body)));

CREATE INDEX IF NOT EXISTS "Document_search_idx" ON "Document"
USING GIN (to_tsvector('english', coalesce(title, '')));

CREATE INDEX IF NOT EXISTS "Person_search_idx" ON "Person"
USING GIN (to_tsvector('english',
  coalesce(name, '') || ' ' || coalesce(designation, '') || ' ' ||
  coalesce(department, '')));

CREATE INDEX IF NOT EXISTS "Wing_search_idx" ON "Wing"
USING GIN (to_tsvector('english',
  coalesce(name, '') || ' ' || coalesce(tagline, '') || ' ' ||
  nss_text_array_join(description)));

-- Page bodies are JSON blocks. `jsonb_to_tsvector` with the "string" filter pulls
-- out every string value, so heading and paragraph text becomes searchable
-- without this migration needing to know the block schema.
-- The extra parentheses matter: an index expression containing an operator has
-- to be parenthesised a second time or Postgres reads the `||` as a syntax error.
CREATE INDEX IF NOT EXISTS "Page_search_idx" ON "Page"
USING GIN (
  (
    to_tsvector('english', coalesce(title, '')) ||
    jsonb_to_tsvector('english', blocks, '["string"]')
  )
);
