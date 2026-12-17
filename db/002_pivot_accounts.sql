-- PIVOT accounts: email + password hash, login sessions, and each user's saved progress.
-- Applied by: npm run db

create table if not exists pivot_users (
  id text primary key,
  email text not null unique,
  password_hash text not null,
  created_at text not null
);

create table if not exists pivot_sessions (
  token_hash text primary key,
  user_id text not null references pivot_users(id) on delete cascade,
  expires_at bigint not null
);
create index if not exists pivot_sessions_user_idx on pivot_sessions (user_id);

create table if not exists pivot_app_state (
  user_id text primary key references pivot_users(id) on delete cascade,
  json text not null,
  updated_at timestamptz not null default now()
);
