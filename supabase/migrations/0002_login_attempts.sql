-- Rate limiting for the password login endpoint: 3 failed attempts locks out
-- the requesting IP for 15 minutes. Keyed by IP (not global) so a brute-force
-- attempt from one source doesn't lock out the legitimate user elsewhere.

create table if not exists login_attempts (
  ip text primary key,
  failed_count integer not null default 0,
  locked_until timestamptz,
  updated_at timestamptz not null default now()
);

alter table login_attempts enable row level security;
