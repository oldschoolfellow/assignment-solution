
SET lock_timeout = '5s';
SET statement_timeout = '60s';
SET client_min_messages = WARNING;

BEGIN;

-- 1) Extensions --------------------------------------------------------------
-- pgcrypto provides gen_random_uuid()
CREATE EXTENSION IF NOT EXISTS pgcrypto;

-- 2) Tables -----------------------------------------------------------------

-- USERS
CREATE TABLE IF NOT EXISTS public.users (
  id          uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name        varchar(120) NOT NULL,
  created_at  timestamptz  NOT NULL DEFAULT now()
);

-- IDEAS
CREATE TABLE IF NOT EXISTS public.ideas (
  id          uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  title       varchar(200) NOT NULL,
  description text,
  created_by  uuid NOT NULL REFERENCES public.users(id),
  created_at  timestamptz  NOT NULL DEFAULT now(),
  vote_count  integer      NOT NULL DEFAULT 0
);

-- Indexes for ranked reads & recency
CREATE INDEX IF NOT EXISTS idx_ideas_vote_count ON public.ideas (vote_count DESC);
CREATE INDEX IF NOT EXISTS idx_ideas_created_at ON public.ideas (created_at DESC);

-- VOTES
CREATE TABLE IF NOT EXISTS public.votes (
  id         uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id    uuid NOT NULL REFERENCES public.users(id),
  idea_id    uuid NOT NULL REFERENCES public.ideas(id) ON DELETE CASCADE,
  created_at timestamptz NOT NULL DEFAULT now(),
  CONSTRAINT uq_user_idea UNIQUE (user_id, idea_id)
);

CREATE INDEX IF NOT EXISTS idx_votes_idea_id ON public.votes (idea_id);
CREATE INDEX IF NOT EXISTS idx_votes_user_id ON public.votes (user_id);

-- 3) Trigger functions to maintain ideas.vote_count -------------------------

-- (a) Increment on INSERT
CREATE OR REPLACE FUNCTION public.fn_votes_inc_vote_count()
RETURNS trigger
LANGUAGE plpgsql
AS $$
BEGIN
  UPDATE public.ideas
     SET vote_count = vote_count + 1
   WHERE id = NEW.idea_id;
  RETURN NEW;
END;
$$;

-- (b) Decrement on DELETE (keep >= 0 just in case)
CREATE OR REPLACE FUNCTION public.fn_votes_dec_vote_count()
RETURNS trigger
LANGUAGE plpgsql
AS $$
BEGIN
  UPDATE public.ideas
     SET vote_count = GREATEST(vote_count - 1, 0)
   WHERE id = OLD.idea_id;
  RETURN OLD;
END;
$$;

-- 4) Triggers (idempotent creation) -----------------------------------------

-- Helper: create trigger if not exists
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_trigger WHERE tgname = 'tr_votes_after_insert_inc_counter'
  ) THEN
    CREATE TRIGGER tr_votes_after_insert_inc_counter
    AFTER INSERT ON public.votes
    FOR EACH ROW
    EXECUTE FUNCTION public.fn_votes_inc_vote_count();
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM pg_trigger WHERE tgname = 'tr_votes_after_delete_dec_counter'
  ) THEN
    CREATE TRIGGER tr_votes_after_delete_dec_counter
    AFTER DELETE ON public.votes
    FOR EACH ROW
    EXECUTE FUNCTION public.fn_votes_dec_vote_count();
  END IF;
END$$;

-- 5) Guardrails --------------------------------------------------------------

-- Ensure vote_count can’t be negative (belt & suspenders)
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1
    FROM pg_constraint
    WHERE conname = 'ideas_vote_count_nonnegative'
  ) THEN
    ALTER TABLE public.ideas
      ADD CONSTRAINT ideas_vote_count_nonnegative
      CHECK (vote_count >= 0);
  END IF;
END$$;

COMMIT;

-- ============================================================================
-- Post-migration sanity checks (optional)
-- SELECT table_name FROM information_schema.tables WHERE table_schema='public';
-- \d+ public.users
-- \d+ public.ideas
-- \d+ public.votes
-- ============================================================================
