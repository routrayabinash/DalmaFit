-- Watch links for the web app (Garmin Connect, Fitbit / Pixel Watch through Google Health).
-- New table only: nothing existing changes. Tokens are encrypted by the watch function.
create table if not exists public.watch_links (
  user_id uuid not null references auth.users(id) on delete cascade,
  provider text not null check (provider in ('garmin', 'google')),
  status text not null default 'pending' check (status in ('pending', 'linked', 'not_linked')),
  state text unique,
  verifier text,
  return_to text,
  access_token text,
  refresh_token text,
  expires_at timestamptz,
  scopes text,
  provider_user_id text,
  last_sync timestamptz,
  last_error text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  primary key (user_id, provider)
);
-- Row level security on with no policies: only the watch function (service role) can read or write it.
alter table public.watch_links enable row level security;
revoke all on public.watch_links from anon, authenticated;
