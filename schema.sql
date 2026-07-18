-- WanderSquad Supabase Database Schema
-- Act as a Lead Software Architect: Designed for scale, security, and integration with Next.js & Supabase Auth.

-- Enable UUID generation extension
create extension if not exists "uuid-ossp";

-- =========================================================================
-- 1. USER PROFILES TABLE
-- =========================================================================
create table public.profiles (
    id uuid references auth.users on delete cascade primary key,
    username text unique not null,
    full_name text,
    first_name text,
    middle_name text,
    last_name text,
    preferred_travel text check (preferred_travel in ('domestic', 'international')),
    country text,
    mobile text,
    gender text,
    age integer check (age >= 18),
    travel_with_strangers boolean default true,
    travel_with_opposite_gender boolean default true,
    account_type text default 'public' check (account_type in ('public', 'private')),
    social_links jsonb default '{}'::jsonb,
    avatar_url text,
    bio text,
    interests text[] default '{}'::text[],
    vibe_tags text[] default '{}'::text[],
    travel_style text check (travel_style in ('solo', 'group', 'friends', 'family')),
    personalized_answers jsonb default '{}'::jsonb,
    updated_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- Enable RLS for Profiles
alter table public.profiles enable row level security;

-- Profiles Policies
create policy "Public profiles are viewable by everyone." on public.profiles
    for select using (true);

create policy "Users can insert their own profile." on public.profiles
    for insert with check (auth.uid() = id);

create policy "Users can update their own profile." on public.profiles
    for update using (auth.uid() = id);

-- Trigger to automatically create profile on signup
create or replace function public.handle_new_user()
returns trigger as $$
begin
  insert into public.profiles (id, username, full_name, avatar_url, age, bio, interests, vibe_tags)
  values (
    new.id,
    coalesce(new.raw_user_meta_data->>'username', split_part(new.email, '@', 1) || '_' || substring(md5(random()::text) from 1 for 4)),
    new.raw_user_meta_data->>'full_name',
    new.raw_user_meta_data->>'avatar_url',
    (new.raw_user_meta_data->>'age')::integer,
    new.raw_user_meta_data->>'bio',
    coalesce(array(select jsonb_array_elements_text(new.raw_user_meta_data->'interests')), '{}'::text[]),
    coalesce(array(select jsonb_array_elements_text(new.raw_user_meta_data->'vibe_tags')), '{}'::text[])
  );
  return new;
end;
$$ language plpgsql security definer;

create or replace trigger on_auth_user_created
  after insert on auth.users
  for each row execute procedure public.handle_new_user();


-- =========================================================================
-- 2. TRIP GROUPS & MEMBERSHIP (Stranger Trip Matching)
-- =========================================================================
create table public.trip_groups (
    id uuid default gen_random_uuid() primary key,
    name text not null,
    destination text not null,
    description text,
    start_date date not null,
    end_date date not null,
    max_members integer default 6 check (max_members >= 2),
    vibe_requirements text[] default '{}'::text[],
    is_public boolean default true,
    custom_itinerary jsonb default '[]'::jsonb,
    country text,
    currency text,
    expenses_ledger jsonb default '[]'::jsonb,
    created_at timestamp with time zone default timezone('utc'::text, now()) not null,
    created_by uuid references public.profiles(id) on delete set null,
    status text default 'recruiting' check (status in ('recruiting', 'locked', 'completed', 'cancelled'))
);

create table public.trip_members (
    trip_group_id uuid references public.trip_groups(id) on delete cascade,
    profile_id uuid references public.profiles(id) on delete cascade,
    joined_at timestamp with time zone default timezone('utc'::text, now()) not null,
    primary key (trip_group_id, profile_id)
);

-- Enable RLS for Trip Groups & Members
alter table public.trip_groups enable row level security;
alter table public.trip_members enable row level security;

-- Trip Groups Policies
create policy "Trip groups are viewable by authenticated users." on public.trip_groups
    for select to authenticated using (true);

create policy "Users can create a trip group." on public.trip_groups
    for insert to authenticated with check (auth.uid() = created_by);

create policy "Creators can update their trip groups." on public.trip_groups
    for update to authenticated using (auth.uid() = created_by);

-- Trip Members Policies
create policy "Trip memberships are viewable by anyone in the group." on public.trip_members
    for select to authenticated using (true);

create policy "Users can join a group if space permits." on public.trip_members
    for insert to authenticated with check (
        auth.uid() = profile_id and 
        (
            select count(*) from public.trip_members 
            where trip_group_id = trip_group_id
        ) < (
            select max_members from public.trip_groups 
            where id = trip_group_id
        )
    );

create policy "Users can leave a group." on public.trip_members
    for delete to authenticated using (auth.uid() = profile_id);


-- =========================================================================
-- 3. SAVED ITINERARIES (AI-generated Trip Outlines)
-- =========================================================================
create table public.saved_itineraries (
    id uuid default gen_random_uuid() primary key,
    profile_id uuid references public.profiles(id) on delete cascade not null,
    title text not null,
    destination text not null,
    duration_days integer not null check (duration_days > 0),
    content jsonb not null, -- Stores the JSON day-by-day planning structures
    is_public boolean default false,
    created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- Enable RLS for Saved Itineraries
alter table public.saved_itineraries enable row level security;

-- Saved Itineraries Policies
create policy "Public itineraries are viewable by everyone." on public.saved_itineraries
    for select using (is_public = true or auth.uid() = profile_id);

create policy "Users can save itineraries for themselves." on public.saved_itineraries
    for insert to authenticated with check (auth.uid() = profile_id);

create policy "Users can modify/delete their own itineraries." on public.saved_itineraries
    for all to authenticated using (auth.uid() = profile_id);

-- =========================================================================
-- 4. FOLLOWS TABLE (For Public Accounts)
-- =========================================================================
create table public.follows (
    follower_id uuid references public.profiles(id) on delete cascade not null,
    following_id uuid references public.profiles(id) on delete cascade not null,
    created_at timestamp with time zone default timezone('utc'::text, now()) not null,
    primary key (follower_id, following_id)
);

alter table public.follows enable row level security;

create policy "Follows are viewable by everyone." on public.follows
    for select using (true);

create policy "Users can follow others." on public.follows
    for insert to authenticated with check (auth.uid() = follower_id);

create policy "Users can unfollow others." on public.follows
    for delete to authenticated using (auth.uid() = follower_id);

-- =========================================================================
-- 5. FRIEND REQUESTS TABLE (For Private Accounts)
-- =========================================================================
create table public.friend_requests (
    id uuid default gen_random_uuid() primary key,
    sender_id uuid references public.profiles(id) on delete cascade not null,
    receiver_id uuid references public.profiles(id) on delete cascade not null,
    status text check (status in ('pending', 'accepted', 'declined')) default 'pending' not null,
    created_at timestamp with time zone default timezone('utc'::text, now()) not null,
    unique (sender_id, receiver_id)
);

alter table public.friend_requests enable row level security;

create policy "Users can view their own sent/received friend requests." on public.friend_requests
    for select to authenticated using (auth.uid() = sender_id or auth.uid() = receiver_id);

create policy "Users can send friend requests." on public.friend_requests
    for insert to authenticated with check (auth.uid() = sender_id);

create policy "Users can update/respond to friend requests." on public.friend_requests
    for update to authenticated using (auth.uid() = receiver_id or auth.uid() = sender_id);

