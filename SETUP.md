# JobTracker - Supabase Setup Guide

## Step 1: Create a Supabase Project

1. Go to [https://supabase.com](https://supabase.com) and sign in or create an account
2. Click "New Project"
3. Fill in your project details:
   - Name: `job-tracker` (or any name you prefer)
   - Database Password: Choose a strong password
   - Region: Select the closest region to you
4. Click "Create new project" and wait for setup to complete (~2 minutes)

## Step 2: Get Your Supabase Credentials

1. In your Supabase project dashboard, click on the **Settings** icon (gear) in the left sidebar
2. Go to **API** section
3. You'll see:
   - **Project URL** - Copy this
   - **Project API keys** - Copy the `anon` `public` key

## Step 3: Configure Environment Variables

1. Open the `.env.local` file in the project root
2. Replace the placeholder values:

```env
NEXT_PUBLIC_SUPABASE_URL=https://your-project-id.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-anon-key-here
```

3. Save the file and restart your dev server

## Step 4: Enable Google OAuth

1. In your Supabase dashboard, go to **Authentication** > **Providers**
2. Find **Google** in the list and click on it
3. Toggle **Enable Sign in with Google** to ON
4. You'll need to set up Google OAuth credentials:

### Creating Google OAuth Credentials:

1. Go to [Google Cloud Console](https://console.cloud.google.com/)
2. Create a new project or select an existing one
3. Go to **APIs & Services** > **Credentials**
4. Click **Create Credentials** > **OAuth Client ID**
5. If prompted, configure the OAuth consent screen:
   - User Type: External
   - Fill in app name, user support email, and developer contact
6. For Application Type, select **Web application**
7. Add Authorized redirect URIs:
   - `https://your-project-id.supabase.co/auth/v1/callback`
   - For local development: `http://localhost:3000/auth/callback`
8. Click **Create**
9. Copy the **Client ID** and **Client Secret**

### Back in Supabase:

1. Paste your **Client ID** and **Client Secret** into the respective fields
2. Click **Save**

## Step 5: Test Authentication

1. Make sure your dev server is running: `npm run dev`
2. Go to [http://localhost:3000](http://localhost:3000)
3. Click "Sign In"
4. Click "Continue with Google"
5. Complete the Google sign-in flow
6. You should be redirected to your dashboard!

## Step 6: Set Up Database Tables

Now let's create the database tables to store users and applications. We have prepared SQL migration files for you.

### Running the Migrations

1. In your Supabase dashboard, go to **SQL Editor** (in the left sidebar)
2. Click **New Query**
3. Copy and paste the contents of each migration file in order:

#### Migration 1: Create Users Table

Copy the entire contents of `supabase/migrations/001_create_users_table.sql` and run it.

This creates:
- ✅ **users** table to store user profiles
- ✅ Automatic trigger to create a user record when someone signs up
- ✅ Row Level Security policies
- ✅ Indexes for performance

#### Migration 2: Create Applications Table

Copy the entire contents of `supabase/migrations/002_create_applications_table.sql` and run it.

This creates:
- ✅ **applications** table to track job applications
- ✅ **application_status** enum type
- ✅ **application_stats** view for analytics
- ✅ Row Level Security policies
- ✅ Indexes for performance

### What These Tables Do

**Users Table:**
- Automatically populated when someone signs up via Google OAuth
- Stores: email, full name, avatar URL
- Each user can only see/update their own profile

**Applications Table:**
- Stores all job application data
- Includes: company, position, status, dates, notes, contacts
- Each user can only see/manage their own applications
- Supports 7 status types: applied, screening, interview, offer, rejected, accepted, withdrawn

**Application Stats View:**
- Provides real-time statistics for the dashboard
- Counts applications by status
- Tracks date ranges

## Troubleshooting

### "Invalid API key" error
- Double-check that you copied the correct `anon` `public` key from Supabase
- Make sure there are no extra spaces in your `.env.local` file

### Google sign-in doesn't work
- Verify that the redirect URI in Google Cloud Console matches your Supabase project URL
- Make sure Google OAuth is enabled in Supabase Authentication > Providers

### Redirect loop after sign-in
- Check that your middleware is properly configured
- Verify that the callback route exists at `/app/auth/callback/route.ts`

### Changes not reflecting
- Restart your dev server after updating `.env.local`
- Clear your browser cache and cookies

## Next Steps

Once authentication is working:
- Set up the database tables for job applications
- Implement CRUD operations for applications
- Add filtering and search functionality
- Set up email notifications for follow-ups

---

Need help? Check the [Supabase Documentation](https://supabase.com/docs) or [Next.js Documentation](https://nextjs.org/docs)
