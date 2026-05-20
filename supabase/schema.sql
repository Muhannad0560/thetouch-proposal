-- ─────────────────────────────────────────────
-- The Touch — Proposal Tool DB Schema
-- Run this in your Supabase SQL editor
-- ─────────────────────────────────────────────

-- Proposals table
create table if not exists public.proposals (
  id              text primary key,
  user_id         uuid references auth.users(id) on delete cascade not null,
  internal_title  text not null default 'New Proposal',
  client_name     text not null default '',
  event_name      text not null default '',
  blocks          jsonb not null default '[]',
  status          text not null default 'draft' check (status in ('draft','sent','approved')),
  approved_at     timestamptz,
  expires_at      date,
  created_at      timestamptz not null default now(),
  updated_at      timestamptz not null default now()
);

-- Account settings table (one row per user)
create table if not exists public.account_settings (
  user_id         uuid primary key references auth.users(id) on delete cascade,
  logo_url        text,
  accent_from     text not null default '#8B20D0',
  accent_to       text not null default '#C020A0',
  company_name    text not null default 'The Touch',
  show_branding   boolean not null default true,
  updated_at      timestamptz not null default now()
);

-- Row Level Security
alter table public.proposals enable row level security;
alter table public.account_settings enable row level security;

-- Proposals: owner can do everything
create policy "owner_all" on public.proposals
  for all using (auth.uid() = user_id);

-- Proposals: anyone can read (for public /p/[id] view)
create policy "public_read" on public.proposals
  for select using (true);

-- Proposals: anyone can update status/approved_at (for client approval)
create policy "public_approve" on public.proposals
  for update using (true)
  with check (true);

-- Account settings: owner only
create policy "owner_all" on public.account_settings
  for all using (auth.uid() = user_id);

-- Auto-update updated_at
create or replace function public.update_updated_at()
returns trigger language plpgsql as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

create trigger proposals_updated_at
  before update on public.proposals
  for each row execute function public.update_updated_at();

create trigger account_settings_updated_at
  before update on public.account_settings
  for each row execute function public.update_updated_at();
