-- Update the default status to 'not applied'
-- This is in a separate migration because PostgreSQL requires enum values to be committed before use
alter table public.applications
  alter column status set default 'not applied';

-- Recreate the application_stats view to include the new status
drop view if exists public.application_stats;

create or replace view public.application_stats as
select
  user_id,
  count(*) as total_applications,
  count(*) filter (where status = 'not applied') as not_applied_count,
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
