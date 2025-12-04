-- Add hiring_manager column to applications table
ALTER TABLE public.applications
ADD COLUMN hiring_manager TEXT;

-- Add comment
COMMENT ON COLUMN public.applications.hiring_manager IS 'Name of the hiring manager for personalized cover letter greetings';
