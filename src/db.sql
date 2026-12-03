create table if not exists checks (
  id text primary key,
  created_at timestamptz not null default now(),
  town_id text not null,
  supplier text not null,
  input jsonb not null,
  report jsonb not null,
  buys jsonb not null,
  cost_usd numeric not null default 0
);
create index if not exists checks_created on checks (created_at desc);
