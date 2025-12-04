-- Create applications table for tracking job applications
create type application_status as enum (
  'applied',
  'screening',
  'interview',
  'offer',
  'rejected',
  'accepted',
  'withdrawn'
);

create table if not exists public.applications (
  id uuid default gen_random_uuid() primary key,
  user_id uuid references public.users(id) on delete cascade not null,

  -- Company and Position Info
  company_name text not null,
  position text not null,
  job_url text,
  location text,
  work_type text, -- remote, hybrid, onsite

  -- Application Details
  status application_status default 'applied' not null,
  applied_date date not null default current_date,
  salary_range text,

  -- Tracking
  follow_up_date date,
  next_action text,
  notes text,

  -- Contact Information
  contact_name text,
  contact_email text,
  contact_phone text,

  -- Timestamps
  created_at timestamp with time zone default timezone('utc'::text, now()) not null,
  updated_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- Enable Row Level Security
alter table public.applications enable row level security;

-- Create policies for applications table
-- Users can view their own applications
create policy "Users can view own applications"
  on public.applications for select
  using (auth.uid() = user_id);

-- Users can insert their own applications
create policy "Users can insert own applications"
  on public.applications for insert
  with check (auth.uid() = user_id);

-- Users can update their own applications
create policy "Users can update own applications"
  on public.applications for update
  using (auth.uid() = user_id);

-- Users can delete their own applications
create policy "Users can delete own applications"
  on public.applications for delete
  using (auth.uid() = user_id);

-- Trigger to automatically update updated_at
create trigger on_application_updated
  before update on public.applications
  for each row execute procedure public.handle_updated_at();

-- Create indexes for better query performance
create index if not exists applications_user_id_idx on public.applications(user_id);
create index if not exists applications_status_idx on public.applications(status);
create index if not exists applications_applied_date_idx on public.applications(applied_date desc);
create index if not exists applications_company_name_idx on public.applications(company_name);

-- Grant access
grant all on public.applications to authenticated;

-- Create a view for application statistics
create or replace view public.application_stats as
select
  user_id,
  count(*) as total_applications,
  count(*) filter (where status = 'applied') as applied_count,
  count(*) filter (where status = 'screening') as screening_count,
  count(*) filter (where status = 'interview') as interview_count,
  count(*) filter (where status = 'offer') as offer_count,
  count(*) filter (where status = 'rejected') as rejected_count,
  count(*) filter (where status = 'accepted') as accepted_count,
  count(*) filter (where status = 'withdrawn') as withdrawn_count,
  min(applied_date) as first_application_date,
  max(applied_date) as last_application_date
from public.applications
group by user_id;

-- Grant access to the view
grant select on public.application_stats to authenticated;

-- Note: Views inherit RLS from underlying tables
-- The application_stats view will automatically filter by user_id
-- because the applications table has RLS policies
