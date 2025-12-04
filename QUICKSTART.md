# Quick Start Guide

Get JobTracker running in 5 minutes!

## Prerequisites
- Node.js 18+ installed
- Supabase account (free at [supabase.com](https://supabase.com))

## Setup Steps

### 1. Install Dependencies (30 seconds)
```bash
npm install
```

### 2. Configure Supabase (2 minutes)

**Create Supabase Project:**
1. Go to [app.supabase.com](https://app.supabase.com)
2. Click "New Project"
3. Wait for it to initialize (~2 minutes)

**Get Credentials:**
1. Go to Settings (gear icon) → API
2. Copy "Project URL" and "anon public" key

**Update `.env.local`:**
```env
NEXT_PUBLIC_SUPABASE_URL=https://your-project.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-anon-key-here
```

### 3. Set Up Google OAuth (2 minutes)

**In Google Cloud Console:**
1. Go to [console.cloud.google.com](https://console.cloud.google.com)
2. Create project → APIs & Services → Credentials
3. Create OAuth Client ID (Web application)
4. Add redirect URI: `https://your-project.supabase.co/auth/v1/callback`
5. Copy Client ID and Secret

**In Supabase:**
1. Go to Authentication → Providers → Google
2. Enable it
3. Paste Client ID and Secret
4. Save

### 4. Create Database Tables (1 minute)

**In Supabase SQL Editor:**
1. Go to SQL Editor → New Query
2. Copy entire content of `supabase/migrations/001_create_users_table.sql`
3. Click RUN
4. Repeat for `supabase/migrations/002_create_applications_table.sql`

### 5. Start the App (10 seconds)
```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000)

## Test It Out

1. Click "Sign In"
2. Sign in with Google
3. Check Supabase → Table Editor → `users` table
4. Your user should be there! ✅

## What You Get

✅ Google OAuth login
✅ User profiles auto-created on signup
✅ Protected dashboard
✅ Job applications database ready
✅ Row-level security enabled
✅ Beautiful, responsive UI

## Next Steps

Ready to add features:
- [ ] Create application form
- [ ] Display applications list
- [ ] Add filters and search
- [ ] Set up reminders

## Troubleshooting

**"Cannot find module" errors?**
- Run `npm install` again

**"Invalid Supabase URL"?**
- Check `.env.local` has the correct URL
- Restart dev server: `npm run dev`

**Google sign-in not working?**
- Verify redirect URI in Google Console matches Supabase URL
- Check Google OAuth is enabled in Supabase

**Database errors?**
- Make sure you ran both migration files
- Check SQL Editor for error messages

## Documentation

- 📖 [Full Setup Guide](./SETUP.md) - Detailed instructions
- 🗄️ [Database Schema](./DATABASE.md) - Database documentation
- 📚 [README](./README.md) - Project overview

## Get Help

- [Supabase Discord](https://discord.supabase.com)
- [Next.js Docs](https://nextjs.org/docs)
- [File an issue](https://github.com/your-repo/issues)

---

Built with Next.js 16, TypeScript, Tailwind CSS, and Supabase
