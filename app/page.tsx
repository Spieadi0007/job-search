import Link from 'next/link'
import { createClient } from '@/lib/supabase/server'

export default async function Home() {
  // Check if Supabase is configured
  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL
  const isSupabaseConfigured = supabaseUrl && supabaseUrl !== 'your_supabase_url_here' && supabaseUrl.startsWith('http')

  let user = null
  if (isSupabaseConfigured) {
    const supabase = await createClient()
    const { data } = await supabase.auth.getUser()
    user = data.user
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-green-50 via-white to-green-50">
      {/* Navigation */}
      <nav className="bg-white/80 backdrop-blur-md border-b border-gray-100 sticky top-0 z-50">
        <div className="mx-auto max-w-7xl px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            <Link href="/">
              <h2 className="text-xl font-semibold bg-gradient-to-r from-green-600 to-green-500 bg-clip-text text-transparent cursor-pointer hover:opacity-80 transition-opacity">
                JobTracker
              </h2>
            </Link>
            {user ? (
              <div className="flex items-center gap-4">
                <Link href="/dashboard">
                  <button className="rounded-full bg-gradient-to-r from-green-600 to-green-500 px-6 py-2.5 text-sm font-medium text-white hover:shadow-lg hover:scale-105 transition-all duration-200">
                    Dashboard
                  </button>
                </Link>
              </div>
            ) : (
              <Link href="/auth/signin">
                <button className="rounded-full bg-gradient-to-r from-green-600 to-green-500 px-6 py-2.5 text-sm font-medium text-white hover:shadow-lg hover:scale-105 transition-all duration-200">
                  Sign In
                </button>
              </Link>
            )}
          </div>
        </div>
      </nav>

      {/* Hero Section */}
      <main className="mx-auto max-w-7xl px-6 lg:px-8 py-20 sm:py-32 lg:py-40">
        <div className="text-center">
          {/* Badge */}
          <div className="mb-8 inline-flex items-center rounded-full bg-green-50 px-5 py-2 text-sm font-medium text-green-800 border border-green-100">
            <span className="mr-2">✨</span>
            Streamline Your Job Search
          </div>

          {/* Main Heading */}
          <h1 className="mb-6 text-5xl font-semibold tracking-tight text-gray-900 sm:text-6xl lg:text-7xl">
            Your Job Applications,
            <br />
            <span className="bg-gradient-to-r from-green-600 to-green-500 bg-clip-text text-transparent">
              Organized & Simple
            </span>
          </h1>

          {/* Description */}
          <p className="mx-auto mb-12 max-w-2xl text-lg leading-relaxed text-gray-600 sm:text-xl">
            Track every application, follow up on time, and land your dream job.
            All your job search activities in one beautiful, intuitive dashboard.
          </p>

          {/* CTA Buttons */}
          <div className="flex flex-col items-center justify-center gap-4 sm:flex-row">
            <Link href={user ? "/dashboard" : "/auth/signin"}>
              <button className="w-full sm:w-auto rounded-full bg-gradient-to-r from-green-600 to-green-500 px-8 py-4 text-base font-semibold text-white shadow-lg shadow-green-600/25 hover:shadow-xl hover:shadow-green-600/30 hover:scale-105 transition-all duration-200">
                {user ? "Go to Dashboard" : "Get Started Free"}
              </button>
            </Link>
            <button className="w-full sm:w-auto rounded-full bg-white px-8 py-4 text-base font-semibold text-gray-900 border border-gray-200 hover:border-gray-300 hover:bg-gray-50 transition-all duration-200">
              Learn More
            </button>
          </div>

          {/* Features Grid */}
          <div className="mt-24 grid grid-cols-1 gap-6 sm:grid-cols-3 lg:gap-8">
            <div className="rounded-2xl bg-white p-8 shadow-sm border border-gray-100 hover:shadow-md hover:border-gray-200 transition-all duration-200">
              <div className="w-12 h-12 mb-5 rounded-xl bg-gradient-to-br from-green-50 to-green-50 flex items-center justify-center text-3xl">
                📊
              </div>
              <h3 className="mb-3 text-lg font-semibold text-gray-900">Track Progress</h3>
              <p className="text-base text-gray-600 leading-relaxed">
                Monitor all your applications in one place with real-time status updates
              </p>
            </div>
            <div className="rounded-2xl bg-white p-8 shadow-sm border border-gray-100 hover:shadow-md hover:border-gray-200 transition-all duration-200">
              <div className="w-12 h-12 mb-5 rounded-xl bg-gradient-to-br from-green-50 to-green-50 flex items-center justify-center text-3xl">
                🔔
              </div>
              <h3 className="mb-3 text-lg font-semibold text-gray-900">Smart Reminders</h3>
              <p className="text-base text-gray-600 leading-relaxed">
                Never miss a follow-up with automated notifications and alerts
              </p>
            </div>
            <div className="rounded-2xl bg-white p-8 shadow-sm border border-gray-100 hover:shadow-md hover:border-gray-200 transition-all duration-200">
              <div className="w-12 h-12 mb-5 rounded-xl bg-gradient-to-br from-green-50 to-green-50 flex items-center justify-center text-3xl">
                📈
              </div>
              <h3 className="mb-3 text-lg font-semibold text-gray-900">Analytics</h3>
              <p className="text-base text-gray-600 leading-relaxed">
                Gain valuable insights into your job search performance and trends
              </p>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
