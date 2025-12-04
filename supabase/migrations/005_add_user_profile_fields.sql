-- Add user profile fields for cover letter PDF generation
alter table public.users
add column if not exists phone text,
add column if not exists location text,
add column if not exists title text;
