-- Add resume_text column to users table for storing resume highlights
ALTER TABLE public.users
ADD COLUMN resume_text TEXT;

-- Add comment
COMMENT ON COLUMN public.users.resume_text IS 'Resume highlights and key information to be included in cover letter generation. Plain text or Markdown format.';
