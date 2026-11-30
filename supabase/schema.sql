-- ============================================================================
-- Social Campaign Planner (Bilingual EN / Amharic) - Supabase Schema
-- Run this once in your Supabase SQL Editor (Free Tier compatible)
-- ============================================================================

create extension if not exists "pgcrypto";

create table if not exists public.campaigns (
  id uuid primary key default gen_random_uuid(),
  title text not null default 'Untitled Campaign',
  client_name text not null default 'Personal',
  folder text not null default 'Active Campaigns',
  status text not null default 'draft' check (status in ('draft', 'active', 'completed', 'archived')),
  language_mode text not null default 'bilingual' check (language_mode in ('en', 'am', 'bilingual')),
  goal text not null default '',
  audience text not null default '',
  platforms text[] not null default array['TikTok', 'Instagram', 'Telegram'],
  is_favorite boolean not null default false,
  is_public boolean not null default false,
  share_slug text unique,
  blocks jsonb not null default '[]'::jsonb,
  posts jsonb not null default '[]'::jsonb,
  ai_history jsonb not null default '[]'::jsonb,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_campaigns_updated_at on public.campaigns (updated_at desc);
create index if not exists idx_campaigns_share_slug on public.campaigns (share_slug);

-- Auto-update updated_at timestamp
create or replace function public.set_updated_at()
returns trigger as $$
begin
  new.updated_at = now();
  return new;
end;
$$ language plpgsql;

drop trigger if exists trg_campaigns_updated_at on public.campaigns;
create trigger trg_campaigns_updated_at
before update on public.campaigns
for each row execute function public.set_updated_at();

-- Row Level Security (Starter open workspace policy; lock to auth.uid() when enabling login)
alter table public.campaigns enable row level security;

drop policy if exists "Workspace read access" on public.campaigns;
create policy "Workspace read access"
on public.campaigns for select
using (true);

drop policy if exists "Workspace write access" on public.campaigns;
create policy "Workspace write access"
on public.campaigns for insert
with check (true);

drop policy if exists "Workspace update access" on public.campaigns;
create policy "Workspace update access"
on public.campaigns for update
using (true);

drop policy if exists "Workspace delete access" on public.campaigns;
create policy "Workspace delete access"
on public.campaigns for delete
using (true);
