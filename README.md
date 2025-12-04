# JobTracker

A modern, intuitive job application tracking tool built with Next.js 16, TypeScript, Tailwind CSS, and Supabase.

## Features

- 🔐 Google OAuth authentication via Supabase
- 📊 Track job applications with status updates
- 🎨 Modern, responsive UI
- 🚀 Built with Next.js 16 and TypeScript
- 💾 Secure data storage with Supabase

## Getting Started

### Prerequisites

- Node.js 18+ and npm
- A Supabase account (free at [supabase.com](https://supabase.com))

### Installation

1. **Install dependencies:**
   ```bash
   npm install
   ```

2. **Configure Supabase:**
   - Follow the detailed setup guide in [SETUP.md](./SETUP.md)
   - Add your Supabase URL to `.env.local`

3. **Run the development server:**
   ```bash
   npm run dev
   ```

4. **Open your browser:**
   Navigate to [http://localhost:3000](http://localhost:3000)

## Project Structure

```
job-app-tool/
├── app/
│   ├── auth/              # Authentication routes
│   │   ├── signin/        # Sign-in page
│   │   ├── callback/      # OAuth callback handler
│   │   └── signout/       # Sign-out route
│   ├── dashboard/         # Protected dashboard
│   ├── layout.tsx         # Root layout
│   ├── page.tsx           # Landing page
│   └── globals.css        # Global styles
├── lib/
│   └── supabase/          # Supabase client utilities
│       ├── client.ts      # Browser client
│       ├── server.ts      # Server client
│       └── middleware.ts  # Auth middleware
├── proxy.ts               # Next.js 16 proxy (auth middleware)
└── .env.local             # Environment variables
```

## Authentication Flow

1. User clicks "Sign In" button
2. Redirects to Google OAuth
3. Google authenticates user
4. Callback handler exchanges code for session
5. User is redirected to dashboard
6. Supabase automatically stores user data

## Available Scripts

- `npm run dev` - Start development server
- `npm run build` - Build for production
- `npm start` - Start production server
- `npm run lint` - Run ESLint

## Tech Stack

- **Framework:** Next.js 16 (App Router)
- **Language:** TypeScript
- **Styling:** Tailwind CSS
- **Authentication:** Supabase Auth (Google OAuth)
- **Database:** Supabase (PostgreSQL)
- **Deployment:** Vercel (recommended)

## Next Steps

- [x] Set up Supabase authentication
- [ ] Configure Google OAuth (see [SETUP.md](./SETUP.md))
- [ ] Create database schema for job applications
- [ ] Implement CRUD operations
- [ ] Add filters and search
- [ ] Set up email notifications

## Troubleshooting

If you encounter issues:

1. **Middleware warning:** This is expected with Next.js 16 - we use the new `proxy.ts` convention
2. **Missing Supabase URL:** Add `NEXT_PUBLIC_SUPABASE_URL` to `.env.local`
3. **Auth not working:** Check the [SETUP.md](./SETUP.md) troubleshooting section

## Documentation

- [Supabase Setup Guide](./SETUP.md) - Complete authentication setup
- [Next.js Docs](https://nextjs.org/docs)
- [Supabase Docs](https://supabase.com/docs)
- [Tailwind CSS Docs](https://tailwindcss.com/docs)

## License

MIT

---

Built with ❤️ using [Claude Code](https://claude.com/claude-code)
