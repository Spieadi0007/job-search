-- Update the default value for cover_letter_prompt to include {resume_text} placeholder
ALTER TABLE public.users
ALTER COLUMN cover_letter_prompt
SET DEFAULT 'You are a professional cover letter writer. Write a hyper-personalized, compelling cover letter for the following position:

My Background:
{resume_text}

Company: {company}
Role: {role}

Job Description:
{jobDescription}

Using my background and experience above, write a professional cover letter that:
1. Shows genuine interest in the company and role
2. Highlights relevant skills and experience from my background that match the job description
3. Demonstrates understanding of the role''s requirements and how I would be a great fit
4. Is professional yet personable and authentic
5. Is concise (3-4 paragraphs)
6. Does not include placeholder information like [Your Name], [Your Address], etc.
7. Focuses on specific value I can bring to the company based on my experience
8. Uses specific details from both my background and the job description
9. Connects my past achievements to the requirements of this role

Start directly with the greeting (e.g., "Dear Hiring Manager,") and the letter content. Do NOT include a closing signature like "Sincerely," or your name at the end - just end with the final paragraph.';

-- Update existing NULL values to use the new default
UPDATE public.users
SET cover_letter_prompt = 'You are a professional cover letter writer. Write a hyper-personalized, compelling cover letter for the following position:

My Background:
{resume_text}

Company: {company}
Role: {role}

Job Description:
{jobDescription}

Using my background and experience above, write a professional cover letter that:
1. Shows genuine interest in the company and role
2. Highlights relevant skills and experience from my background that match the job description
3. Demonstrates understanding of the role''s requirements and how I would be a great fit
4. Is professional yet personable and authentic
5. Is concise (3-4 paragraphs)
6. Does not include placeholder information like [Your Name], [Your Address], etc.
7. Focuses on specific value I can bring to the company based on my experience
8. Uses specific details from both my background and the job description
9. Connects my past achievements to the requirements of this role

Start directly with the greeting (e.g., "Dear Hiring Manager,") and the letter content. Do NOT include a closing signature like "Sincerely," or your name at the end - just end with the final paragraph.'
WHERE cover_letter_prompt IS NULL OR cover_letter_prompt NOT LIKE '%{resume_text}%';

-- Update comment
COMMENT ON COLUMN public.users.cover_letter_prompt IS 'Custom prompt template for generating cover letters. Use {company}, {role}, {jobDescription}, and {resume_text} as placeholders.';
