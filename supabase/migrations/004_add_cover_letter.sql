-- Add cover_letter column to applications table
alter table public.applications
add column if not exists cover_letter text;
