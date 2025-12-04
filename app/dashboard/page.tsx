import { createClient } from '@/lib/supabase/server'
import { redirect } from 'next/navigation'
import Link from 'next/link'
import ApplicationsTable from './applications-table'

// Dashboard page with inline editable table
export default async function DashboardPage() {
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

  // Fetch applications
  const { data: applications } = await supabase
    .from('applications')
    .select('*')
    .eq('user_id', user.id)
    .order('applied_date', { ascending: false })
    .limit(10)

  // Fetch stats
  const { data: stats } = await supabase
    .from('application_stats')
    .select('*')
    .eq('user_id', user.id)
    .single()

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Navigation */}
      <nav className="bg-white border-b border-gray-100 sticky top-0 z-10 backdrop-blur-sm bg-white/95">
        <div className="mx-auto max-w-7xl px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            <Link href="/">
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
              <Link
                href="/profile"
                className="rounded-full px-5 py-2.5 text-sm font-medium text-gray-700 hover:bg-gray-50 transition-all duration-200 border border-gray-200 hover:border-gray-300"
              >
                Profile Settings
              </Link>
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

      {/* Dashboard Content */}
      <main className="mx-auto max-w-7xl px-6 lg:px-8 py-8 lg:py-12">
        {/* Welcome Section */}
        <div className="mb-10">
          <h1 className="text-4xl font-semibold text-gray-900 mb-3">
            Welcome back, {user.user_metadata?.full_name?.split(' ')[0] || 'there'}
          </h1>
          <p className="text-lg text-gray-600">Track and manage your job applications</p>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 mb-10">
          <div className="bg-white rounded-2xl p-6 shadow-sm hover:shadow-md transition-shadow duration-200 border border-gray-100">
            <div className="flex items-start justify-between mb-4">
              <div className="w-12 h-12 rounded-xl bg-gray-50 flex items-center justify-center text-2xl">
                📝
              </div>
            </div>
            <p className="text-3xl font-semibold text-gray-900 mb-1">{stats?.total_applications || 0}</p>
            <p className="text-sm font-medium text-gray-500">Total Applications</p>
          </div>

          <div className="bg-white rounded-2xl p-6 shadow-sm hover:shadow-md transition-shadow duration-200 border border-gray-100">
            <div className="flex items-start justify-between mb-4">
              <div className="w-12 h-12 rounded-xl bg-amber-50 flex items-center justify-center text-2xl">
                ⏳
              </div>
            </div>
            <p className="text-3xl font-semibold text-gray-900 mb-1">{(stats?.applied_count || 0) + (stats?.screening_count || 0)}</p>
            <p className="text-sm font-medium text-gray-500">In Progress</p>
          </div>

          <div className="bg-white rounded-2xl p-6 shadow-sm hover:shadow-md transition-shadow duration-200 border border-gray-100">
            <div className="flex items-start justify-between mb-4">
              <div className="w-12 h-12 rounded-xl bg-blue-50 flex items-center justify-center text-2xl">
                📞
              </div>
            </div>
            <p className="text-3xl font-semibold text-gray-900 mb-1">{stats?.interview_count || 0}</p>
            <p className="text-sm font-medium text-gray-500">Interviews</p>
          </div>

          <div className="bg-white rounded-2xl p-6 shadow-sm hover:shadow-md transition-shadow duration-200 border border-gray-100">
            <div className="flex items-start justify-between mb-4">
              <div className="w-12 h-12 rounded-xl bg-green-50 flex items-center justify-center text-2xl">
                🎉
              </div>
            </div>
            <p className="text-3xl font-semibold text-gray-900 mb-1">{stats?.offer_count || 0}</p>
            <p className="text-sm font-medium text-gray-500">Offers Received</p>
          </div>
        </div>

        {/* Applications Table */}
        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
          <ApplicationsTable initialApplications={applications || []} userProfile={userProfile} />
        </div>
      </main>
    </div>
  )
}
