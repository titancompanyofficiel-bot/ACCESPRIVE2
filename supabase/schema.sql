-- ============================================
-- ACCESPRIVE2 — Supabase Schema
-- Run this in the Supabase SQL Editor
-- ============================================

-- Enable UUID extension
create extension if not exists "uuid-ossp";

-- ---- Sessions ----
create table if not exists public.sessions (
  id uuid primary key default uuid_generate_v4(),
  created_at timestamptz default now(),
  ip text,
  user_agent text
);

-- ---- Posts ----
create table if not exists public.posts (
  id uuid primary key default uuid_generate_v4(),
  title text not null,
  description text not null default '',
  media_url text,
  media_type text check (media_type in ('image', 'video', 'pdf')),
  category text,
  likes_count int not null default 0,
  created_at timestamptz default now()
);

-- ---- Comments ----
create table if not exists public.comments (
  id uuid primary key default uuid_generate_v4(),
  post_id uuid not null references public.posts(id) on delete cascade,
  session_id uuid not null,
  content text not null,
  created_at timestamptz default now()
);

-- ---- Likes (unique per session per post) ----
create table if not exists public.likes (
  id uuid primary key default uuid_generate_v4(),
  post_id uuid not null references public.posts(id) on delete cascade,
  session_id uuid not null,
  unique (post_id, session_id)
);

-- ---- Chat Messages ----
create table if not exists public.chat_messages (
  id uuid primary key default uuid_generate_v4(),
  session_id uuid not null,
  username text not null default 'Visiteur',
  message text not null default '',
  file_url text,
  file_type text,
  created_at timestamptz default now()
);

-- ---- Row Level Security ----

-- Posts: public read, admin insert/update/delete
alter table public.posts enable row level security;
create policy "Posts are viewable by everyone" on public.posts for select using (true);
create policy "Posts are insertable by authenticated" on public.posts for insert with check (auth.role() = 'authenticated');
create policy "Posts are updatable by authenticated" on public.posts for update using (auth.role() = 'authenticated');
create policy "Posts are deletable by authenticated" on public.posts for delete using (auth.role() = 'authenticated');

-- Comments: public read + insert
alter table public.comments enable row level security;
create policy "Comments are viewable by everyone" on public.comments for select using (true);
create policy "Comments are insertable by everyone" on public.comments for insert with check (true);

-- Likes: public read + insert
alter table public.likes enable row level security;
create policy "Likes are viewable by everyone" on public.likes for select using (true);
create policy "Likes are insertable by everyone" on public.likes for insert with check (true);

-- Chat: public read + insert
alter table public.chat_messages enable row level security;
create policy "Chat messages are viewable by everyone" on public.chat_messages for select using (true);
create policy "Chat messages are insertable by everyone" on public.chat_messages for insert with check (true);

-- Sessions
alter table public.sessions enable row level security;
create policy "Sessions are insertable by everyone" on public.sessions for insert with check (true);
create policy "Sessions are viewable by everyone" on public.sessions for select using (true);

-- ---- Realtime ----
alter publication supabase_realtime add table public.posts;
alter publication supabase_realtime add table public.comments;
alter publication supabase_realtime add table public.likes;
alter publication supabase_realtime add table public.chat_messages;

-- ---- Storage (run in Supabase dashboard) ----
-- Create a public bucket called "media" with folders: images/, pdf/, videos/
-- Set public read policy on the bucket
