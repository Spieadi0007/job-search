import { createClient } from '@/lib/supabase/server'
import { redirect } from 'next/navigation'
import Link from 'next/link'
import ProfileForm from './profile-form'

export default async function ProfilePage() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  if (!user) {
    redirect('/auth/signin')
  }

  // Fetch user profile data
  const { data: userProfile } = await supabase
    .from('users')
    .select('*')
    .eq('id', user.id)
    .single()

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Navigation */}
      <nav className="bg-white border-b border-gray-100 sticky top-0 z-10 backdrop-blur-sm bg-white/95">
        <div className="mx-auto max-w-7xl px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            <Link href="/dashboard">
              <h2 className="text-xl font-semibold bg-gradient-to-r from-green-600 to-green-500 bg-clip-text text-transparent cursor-pointer hover:opacity-80 transition-opacity">
                JobTracker
              </h2>
            </Link>
            <div className="flex items-center gap-6">
              <div className="flex items-center gap-3 px-4 py-2 rounded-full hover:bg-gray-50 transition-colors cursor-pointer">
                {user.user_metadata?.avatar_url && (
                  <img
                    src={user.user_metadata.avatar_url}
                    alt={user.user_metadata?.full_name || 'User'}
                    className="w-8 h-8 rounded-full ring-2 ring-gray-100"
                  />
                )}
                <span className="text-sm font-medium text-gray-700">{user.user_metadata?.full_name || user.email}</span>
              </div>
              <form action="/auth/signout" method="post">
                <button
                  type="submit"
                  className="rounded-full px-5 py-2.5 text-sm font-medium text-gray-700 hover:bg-gray-50 transition-all duration-200 border border-gray-200 hover:border-gray-300"
                >
                  Sign Out
                </button>
              </form>
            </div>
          </div>
        </div>
      </nav>

      {/* Profile Content */}
      <main className="mx-auto max-w-3xl px-6 lg:px-8 py-8 lg:py-12">
        <div className="mb-10">
          <Link
            href="/dashboard"
            className="text-sm text-gray-600 hover:text-rose-600 transition-colors mb-4 inline-flex items-center gap-2"
          >
            ← Back to Dashboard
          </Link>
          <h1 className="text-4xl font-semibold text-gray-900 mb-3 mt-4">
            Profile Settings
          </h1>
          <p className="text-lg text-gray-600">Update your profile information for PDF cover letters</p>
        </div>

        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-8">
          <ProfileForm userProfile={userProfile} email={user.email || ''} />
        </div>
      </main>
    </div>
  )
}
