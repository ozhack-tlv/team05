-- PIVOT Combat Fitness: registration, groups, availability, votes, attendance, announcements, reports.
-- Privacy: no ID numbers, no phone numbers, no street address. Only a display name, birth year+month,
-- a general area and training preferences. Everything is deleted with the account (on delete cascade).
-- Applied by: npm run db

create table if not exists fitness_profiles (
  user_id text primary key references pivot_users(id) on delete cascade,
  display_name text not null,
  birth_year int not null,
  birth_month int not null,
  area text not null,
  level text not null,
  availability jsonb not null default '[]'::jsonb,
  guardian_consent boolean not null default false,
  verification text not null default 'demo_unverified',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists fitness_groups (
  id text primary key,
  name text not null,
  area text not null,
  level text not null,
  min_age int not null,
  max_age int not null,
  description text not null default '',
  created_by text not null references pivot_users(id) on delete cascade,
  chosen_slots jsonb not null default '[]'::jsonb,
  locked_at timestamptz,
  created_at timestamptz not null default now()
);

create table if not exists fitness_members (
  group_id text not null references fitness_groups(id) on delete cascade,
  user_id text not null references pivot_users(id) on delete cascade,
  role text not null default 'member',
  status text not null default 'active',
  availability jsonb not null default '[]'::jsonb,
  joined_at timestamptz not null default now(),
  primary key (group_id, user_id)
);
create index if not exists fitness_members_user_idx on fitness_members (user_id);

create table if not exists fitness_votes (
  group_id text not null references fitness_groups(id) on delete cascade,
  user_id text not null references pivot_users(id) on delete cascade,
  slot text not null,
  primary key (group_id, user_id, slot)
);

create table if not exists fitness_attendance (
  group_id text not null references fitness_groups(id) on delete cascade,
  user_id text not null references pivot_users(id) on delete cascade,
  session_date date not null,
  rsvp text,
  attended boolean not null default false,
  primary key (group_id, user_id, session_date)
);

create table if not exists fitness_announcements (
  id text primary key,
  group_id text not null references fitness_groups(id) on delete cascade,
  author_id text not null references pivot_users(id) on delete cascade,
  body text not null,
  created_at timestamptz not null default now()
);
create index if not exists fitness_announcements_group_idx on fitness_announcements (group_id, created_at desc);

create table if not exists fitness_reports (
  id text primary key,
  group_id text not null references fitness_groups(id) on delete cascade,
  reporter_id text not null references pivot_users(id) on delete cascade,
  target_user_id text,
  reason text not null,
  created_at timestamptz not null default now()
);

create table if not exists fitness_blocks (
  blocker_id text not null references pivot_users(id) on delete cascade,
  blocked_id text not null references pivot_users(id) on delete cascade,
  primary key (blocker_id, blocked_id)
);
