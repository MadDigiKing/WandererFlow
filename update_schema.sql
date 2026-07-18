-- WanderFlow DB Schema Update (Run this if you already initialized the base schema)
-- Appends onboarding variables and creates follows / friend requests tables.

-- =========================================================================
-- 1. ALTER USER PROFILES TABLE
-- =========================================================================
alter table public.profiles 
    add column if not exists first_name text,
    add column if not exists middle_name text,
    add column if not exists last_name text,
    add column if not exists preferred_travel text check (preferred_travel in ('domestic', 'international')),
    add column if not exists country text,
    add column if not exists mobile text,
    add column if not exists gender text,
    add column if not exists travel_with_strangers boolean default true,
    add column if not exists travel_with_opposite_gender boolean default true,
    add column if not exists account_type text default 'public' check (account_type in ('public', 'private')),
    add column if not exists social_links jsonb default '{}'::jsonb;

-- =========================================================================
-- 2. CREATE FOLLOWS TABLE (For Public Accounts)
-- =========================================================================
create table if not exists public.follows (
    follower_id uuid references public.profiles(id) on delete cascade not null,
    following_id uuid references public.profiles(id) on delete cascade not null,
    created_at timestamp with time zone default timezone('utc'::text, now()) not null,
    primary key (follower_id, following_id)
);

alter table public.follows enable row level security;

-- Drop policies if they exist to avoid collision during re-run
drop policy if exists "Follows are viewable by everyone." on public.follows;
drop policy if exists "Users can follow others." on public.follows;
drop policy if exists "Users can unfollow others." on public.follows;

create policy "Follows are viewable by everyone." on public.follows
    for select using (true);

create policy "Users can follow others." on public.follows
    for insert to authenticated with check (auth.uid() = follower_id);

create policy "Users can unfollow others." on public.follows
    for delete to authenticated using (auth.uid() = follower_id);

-- =========================================================================
-- 3. CREATE FRIEND REQUESTS TABLE (For Private Accounts)
-- =========================================================================
create table if not exists public.friend_requests (
    id uuid default gen_random_uuid() primary key,
    sender_id uuid references public.profiles(id) on delete cascade not null,
    receiver_id uuid references public.profiles(id) on delete cascade not null,
    status text check (status in ('pending', 'accepted', 'declined')) default 'pending' not null,
    created_at timestamp with time zone default timezone('utc'::text, now()) not null,
    unique (sender_id, receiver_id)
);

alter table public.friend_requests enable row level security;

-- Drop policies if they exist to avoid collision during re-run
drop policy if exists "Users can view their own sent/received friend requests." on public.friend_requests;
drop policy if exists "Users can send friend requests." on public.friend_requests;
drop policy if exists "Users can update/respond to friend requests." on public.friend_requests;

create policy "Users can view their own sent/received friend requests." on public.friend_requests
    for select to authenticated using (auth.uid() = sender_id or auth.uid() = receiver_id);

create policy "Users can send friend requests." on public.friend_requests
    for insert to authenticated with check (auth.uid() = sender_id);

create policy "Users can update/respond to friend requests." on public.friend_requests
    for update to authenticated using (auth.uid() = receiver_id or auth.uid() = sender_id);
