// Database types for Supabase tables

export type ApplicationStatus =
  | 'not applied'
  | 'applied'
  | 'screening'
  | 'interview'
  | 'offer'
  | 'rejected'
  | 'accepted'
  | 'withdrawn'

export type WorkType = 'remote' | 'hybrid' | 'onsite'

export interface User {
  id: string
  email: string
  full_name: string | null
  avatar_url: string | null
  phone: string | null
  location: string | null
  title: string | null
  cover_letter_prompt: string | null
  resume_text: string | null
  created_at: string
  updated_at: string
}

export interface Application {
  id: string
  user_id: string

  // Company and Position Info
  company_name: string
  position: string
  job_url: string | null
  job_description: string | null
  cover_letter: string | null
  location: string | null
  work_type: WorkType | null
  hiring_manager: string | null

  // Application Details
  status: ApplicationStatus
  applied_date: string
  salary_range: string | null

  // Tracking
  follow_up_date: string | null
  next_action: string | null
  notes: string | null

  // Contact Information
  contact_name: string | null
  contact_email: string | null
  contact_phone: string | null

  // Timestamps
  created_at: string
  updated_at: string
}

export interface ApplicationStats {
  user_id: string
  total_applications: number
  not_applied_count: number
  applied_count: number
  screening_count: number
  interview_count: number
  offer_count: number
  rejected_count: number
  accepted_count: number
  withdrawn_count: number
  first_application_date: string | null
  last_application_date: string | null
}

// Insert types (for creating new records)
export type InsertApplication = Omit<Application, 'id' | 'created_at' | 'updated_at' | 'user_id'> & {
  user_id?: string
}

export type UpdateApplication = Partial<InsertApplication>

// Status display helpers
export const STATUS_LABELS: Record<ApplicationStatus, string> = {
  'not applied': 'Not Applied',
  applied: 'Applied',
  screening: 'Screening',
  interview: 'Interview',
  offer: 'Offer',
  rejected: 'Rejected',
  accepted: 'Accepted',
  withdrawn: 'Withdrawn',
}

export const STATUS_COLORS: Record<ApplicationStatus, { bg: string; text: string; badge: string }> = {
  'not applied': { bg: 'bg-slate-50', text: 'text-slate-700', badge: 'bg-slate-100' },
  applied: { bg: 'bg-gray-50', text: 'text-gray-700', badge: 'bg-gray-100' },
  screening: { bg: 'bg-blue-50', text: 'text-blue-700', badge: 'bg-blue-100' },
  interview: { bg: 'bg-purple-50', text: 'text-purple-700', badge: 'bg-purple-100' },
  offer: { bg: 'bg-green-50', text: 'text-green-700', badge: 'bg-green-100' },
  rejected: { bg: 'bg-red-50', text: 'text-red-700', badge: 'bg-red-100' },
  accepted: { bg: 'bg-emerald-50', text: 'text-emerald-700', badge: 'bg-emerald-100' },
  withdrawn: { bg: 'bg-orange-50', text: 'text-orange-700', badge: 'bg-orange-100' },
}
