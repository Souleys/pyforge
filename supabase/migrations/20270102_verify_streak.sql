-- Additive migration. Existing accounts stay verified so nobody is locked out.

ALTER TABLE public.users ADD COLUMN IF NOT EXISTS email_verified INTEGER NOT NULL DEFAULT 1;
ALTER TABLE public.preferences ADD COLUMN IF NOT EXISTS streak_frozen_days TEXT NOT NULL DEFAULT '';

CREATE TABLE IF NOT EXISTS public.email_verifications (
  token_hash TEXT PRIMARY KEY,
  user_id TEXT NOT NULL,
  expires_at BIGINT NOT NULL,
  used_at BIGINT,
  created_at BIGINT NOT NULL
);

ALTER TABLE public.email_verifications ENABLE ROW LEVEL SECURITY;
