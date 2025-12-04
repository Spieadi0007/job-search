-- Create users table that extends Supabase Auth
-- This table stores additional user information beyond what auth.users provides

create table if not exists public.users (
  id uuid references auth.users on delete cascade primary key,
  email text unique not null,
  full_name text,
  avatar_url text,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null,
  updated_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- Enable Row Level Security
alter table public.users enable row level security;

-- Drop existing policies if they exist
drop policy if exists "Users can view own profile" on public.users;
drop policy if exists "Users can update own profile" on public.users;

-- Create policies for users table
-- Users can view their own data
create policy "Users can view own profile"
  on public.users for select
  using (auth.uid() = id);

-- Users can update their own data
create policy "Users can update own profile"
  on public.users for update
  using (auth.uid() = id);

-- Function to handle new user creation
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer set search_path = public
as $$
begin
  insert into public.users (id, email, full_name, avatar_url)
  values (
    new.id,
    new.email,
    new.raw_user_meta_data->>'full_name',
    new.raw_user_meta_data->>'avatar_url'
  );
  return new;
exception
  when unique_violation then
    -- User already exists, just return
    return new;
end;
$$;

-- Drop existing trigger if it exists
drop trigger if exists on_auth_user_created on auth.users;

-- Trigger to automatically create user profile on signup
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute procedure public.handle_new_user();

-- Backfill existing users from auth.users into public.users
insert into public.users (id, email, full_name, avatar_url, created_at)
select
  id,
  email,
  raw_user_meta_data->>'full_name' as full_name,
  raw_user_meta_data->>'avatar_url' as avatar_url,
  created_at
from auth.users
where id not in (select id from public.users)
on conflict (id) do nothing;

-- Function to update updated_at timestamp
create or replace function public.handle_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

-- Drop existing trigger if it exists
drop trigger if exists on_user_updated on public.users;

-- Trigger to automatically update updated_at
create trigger on_user_updated
  before update on public.users
  for each row execute procedure public.handle_updated_at();

-- Create index for faster lookups
create index if not exists users_email_idx on public.users(email);

-- Grant access
grant usage on schema public to anon, authenticated;
grant all on public.users to authenticated;
grant select on public.users to anon;
