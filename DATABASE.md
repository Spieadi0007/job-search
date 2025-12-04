# Database Schema Documentation

## Overview

This application uses Supabase (PostgreSQL) with Row Level Security (RLS) to ensure users can only access their own data.

## Schema Diagram

```
auth.users (managed by Supabase Auth)
    ↓
public.users (1:1 with auth.users)
    ↓
public.applications (many:1 with users)
```

## Tables

### 1. `public.users`

Extended user profiles automatically created on signup.

| Column       | Type      | Description                          |
|-------------|-----------|--------------------------------------|
| id          | uuid      | Primary key, references auth.users   |
| email       | text      | User's email (unique)                |
| full_name   | text      | User's full name from OAuth          |
| avatar_url  | text      | Profile picture URL from OAuth       |
| created_at  | timestamp | When the user signed up              |
| updated_at  | timestamp | Last profile update                  |

**Policies:**
- Users can SELECT their own profile
- Users can UPDATE their own profile

**Triggers:**
- `on_auth_user_created`: Automatically creates user record when auth signup occurs
- `on_user_updated`: Updates the updated_at timestamp

### 2. `public.applications`

Job applications tracking.

| Column          | Type               | Description                           |
|----------------|--------------------|------------------------------------- |
| id             | uuid               | Primary key                           |
| user_id        | uuid               | References public.users               |
| company_name   | text               | Company name (required)               |
| position       | text               | Job position (required)               |
| job_url        | text               | Link to job posting                   |
| location       | text               | Job location                          |
| work_type      | text               | remote, hybrid, or onsite             |
| status         | application_status | Current application status            |
| applied_date   | date               | When you applied                      |
| salary_range   | text               | Salary range if known                 |
| follow_up_date | date               | When to follow up                     |
| next_action    | text               | Next step to take                     |
| notes          | text               | Additional notes                      |
| contact_name   | text               | Recruiter/contact name                |
| contact_email  | text               | Contact email                         |
| contact_phone  | text               | Contact phone                         |
| created_at     | timestamp          | When record was created               |
| updated_at     | timestamp          | Last update time                      |

**Application Status Values:**
- `applied` - Initial application submitted
- `screening` - Phone screen or initial review
- `interview` - In interview process
- `offer` - Received an offer
- `rejected` - Application rejected
- `accepted` - Offer accepted
- `withdrawn` - You withdrew your application

**Policies:**
- Users can SELECT their own applications
- Users can INSERT their own applications
- Users can UPDATE their own applications
- Users can DELETE their own applications

**Triggers:**
- `on_application_updated`: Updates the updated_at timestamp

**Indexes:**
- `applications_user_id_idx`: Fast user lookups
- `applications_status_idx`: Filter by status
- `applications_applied_date_idx`: Sort by date
- `applications_company_name_idx`: Search by company

### 3. `public.application_stats` (View)

Aggregated statistics per user.

| Column                    | Type    | Description                      |
|--------------------------|---------|----------------------------------|
| user_id                  | uuid    | User ID                          |
| total_applications       | bigint  | Total number of applications     |
| applied_count            | bigint  | Count with status 'applied'      |
| screening_count          | bigint  | Count with status 'screening'    |
| interview_count          | bigint  | Count with status 'interview'    |
| offer_count              | bigint  | Count with status 'offer'        |
| rejected_count           | bigint  | Count with status 'rejected'     |
| accepted_count           | bigint  | Count with status 'accepted'     |
| withdrawn_count          | bigint  | Count with status 'withdrawn'    |
| first_application_date   | date    | Earliest application date        |
| last_application_date    | date    | Most recent application date     |

## Row Level Security (RLS)

All tables have RLS enabled. This means:
- Users can only see their own data
- Queries automatically filter by `auth.uid()`
- No need to add `WHERE user_id = ...` in your queries
- Database enforces access control at the row level

## Automatic Features

### 1. User Creation on Signup
When a user signs up via Google OAuth:
1. Supabase Auth creates a record in `auth.users`
2. Trigger `on_auth_user_created` fires
3. Function `handle_new_user()` extracts metadata
4. Creates a record in `public.users` with email, name, and avatar

### 2. Timestamp Updates
Both `users` and `applications` tables automatically update `updated_at` on any UPDATE operation.

### 3. Statistics View
The `application_stats` view is automatically updated as applications are added/modified.

## Example Queries

### Get current user profile
```sql
SELECT * FROM public.users WHERE id = auth.uid();
```

### Get all applications for current user
```sql
SELECT * FROM public.applications WHERE user_id = auth.uid() ORDER BY applied_date DESC;
```

### Get user statistics
```sql
SELECT * FROM public.application_stats WHERE user_id = auth.uid();
```

### Create new application
```sql
INSERT INTO public.applications (user_id, company_name, position, status, applied_date)
VALUES (auth.uid(), 'Google', 'Software Engineer', 'applied', CURRENT_DATE);
```

### Update application status
```sql
UPDATE public.applications
SET status = 'interview', next_action = 'Prepare for technical interview'
WHERE id = 'application-uuid' AND user_id = auth.uid();
```

## TypeScript Types

All database types are defined in `lib/types/database.ts`:
- `User`
- `Application`
- `ApplicationStats`
- `ApplicationStatus`
- `InsertApplication`
- `UpdateApplication`

## Running Migrations

See [SETUP.md](./SETUP.md) for step-by-step instructions on running the SQL migrations in Supabase.

## Backup and Recovery

Supabase automatically backs up your database. To manually backup:
1. Go to Supabase Dashboard
2. Settings → Database
3. Click "Backup now"

## Performance Considerations

- All foreign keys are indexed
- Frequently queried columns have indexes
- RLS policies use indexed columns (user_id)
- Use the stats view instead of aggregating in application code

## Future Enhancements

Potential additions:
- Interview rounds tracking (separate table)
- Document attachments (resume versions, cover letters)
- Activity/timeline log
- Email reminders (via Supabase Edge Functions)
- Application templates
- Company notes/ratings
