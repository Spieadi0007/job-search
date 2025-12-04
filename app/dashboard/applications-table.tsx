'use client'

import { useState } from 'react'
import { createClient } from '@/lib/supabase/client'
import { useRouter } from 'next/navigation'
import type { Application, ApplicationStatus, User } from '@/lib/types/database'
import jsPDF from 'jspdf'

interface ApplicationsTableProps {
  initialApplications: Application[]
  userProfile: User | null
}

export default function ApplicationsTable({ initialApplications, userProfile }: ApplicationsTableProps) {
  const router = useRouter()
  const [isAdding, setIsAdding] = useState(false)
  const [searchQuery, setSearchQuery] = useState('')
  const [newApp, setNewApp] = useState({
    company_name: '',
    position: '',
    hiring_manager: '',
    job_url: '',
    job_description: '',
    status: 'not applied' as ApplicationStatus,
  })
  const [updatingStatus, setUpdatingStatus] = useState<string | null>(null)
  const [selectedDescription, setSelectedDescription] = useState<{ company: string; role: string; description: string } | null>(null)
  const [generatingCoverLetter, setGeneratingCoverLetter] = useState<string | null>(null)
  const [coverLetter, setCoverLetter] = useState<{ company: string; role: string; content: string; applicationId: string; jobDescription: string; hiringManager?: string } | null>(null)
  const [isEditingCoverLetter, setIsEditingCoverLetter] = useState(false)
  const [editedCoverLetter, setEditedCoverLetter] = useState('')

  // Filter applications based on search query
  const filteredApplications = initialApplications.filter((app) => {
    if (!searchQuery) return true
    const query = searchQuery.toLowerCase()
    return (
      app.company_name.toLowerCase().includes(query) ||
      app.position.toLowerCase().includes(query) ||
      app.status.toLowerCase().includes(query)
    )
  })

  const handleAdd = async () => {
    if (!newApp.company_name || !newApp.position) {
      alert('Company and Role are required')
      return
    }

    const supabase = createClient()
    const { data: { user } } = await supabase.auth.getUser()

    if (!user) return

    const { error } = await supabase.from('applications').insert({
      user_id: user.id,
      company_name: newApp.company_name,
      position: newApp.position,
      hiring_manager: newApp.hiring_manager || null,
      job_url: newApp.job_url || null,
      job_description: newApp.job_description || null,
      status: newApp.status,
      applied_date: new Date().toISOString().split('T')[0],
    })

    if (error) {
      console.error('Error:', error)
      alert('Failed to add application')
      return
    }

    setIsAdding(false)
    setNewApp({ company_name: '', position: '', hiring_manager: '', job_url: '', job_description: '', status: 'not applied' })
    router.refresh()
  }

  const handleCancel = () => {
    setIsAdding(false)
    setNewApp({ company_name: '', position: '', hiring_manager: '', job_url: '', job_description: '', status: 'not applied' })
  }

  const handleStatusChange = async (appId: string, newStatus: ApplicationStatus) => {
    setUpdatingStatus(appId)

    const supabase = createClient()
    const { error } = await supabase
      .from('applications')
      .update({ status: newStatus })
      .eq('id', appId)

    if (error) {
      console.error('Error:', error)
      alert('Failed to update status')
    } else {
      router.refresh()
    }

    setUpdatingStatus(null)
  }

  const handleGenerateCoverLetter = async (applicationId: string, company: string, role: string, description: string, hiringManager?: string) => {
    setGeneratingCoverLetter(company)

    try {
      const response = await fetch('/api/generate-cover-letter', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          applicationId,
          company,
          role,
          jobDescription: description,
          hiringManager: hiringManager || null,
        }),
      })

      if (!response.ok) {
        throw new Error('Failed to generate cover letter')
      }

      const data = await response.json()
      setCoverLetter({
        company,
        role,
        content: data.coverLetter,
        applicationId,
        jobDescription: description,
        hiringManager,
      })
      setEditedCoverLetter(data.coverLetter)
      // Refresh to get the saved cover letter from the database
      router.refresh()
    } catch (error) {
      console.error('Error:', error)
      alert('Failed to generate cover letter')
    } finally {
      setGeneratingCoverLetter(null)
    }
  }

  const handleSaveCoverLetter = async () => {
    if (!coverLetter) return

    const supabase = createClient()
    const { error } = await supabase
      .from('applications')
      .update({ cover_letter: editedCoverLetter })
      .eq('id', coverLetter.applicationId)

    if (error) {
      console.error('Error:', error)
      alert('Failed to save cover letter')
      return
    }

    setCoverLetter({ ...coverLetter, content: editedCoverLetter })
    setIsEditingCoverLetter(false)
    router.refresh()
    alert('Cover letter saved successfully!')
  }

  const handleRegenerateCoverLetter = async () => {
    if (!coverLetter) return

    setCoverLetter(null)
    setIsEditingCoverLetter(false)
    await handleGenerateCoverLetter(
      coverLetter.applicationId,
      coverLetter.company,
      coverLetter.role,
      coverLetter.jobDescription,
      coverLetter.hiringManager
    )
  }

  const handleDownloadPDF = () => {
    if (!coverLetter || !userProfile) return

    const doc = new jsPDF()
    const pageWidth = doc.internal.pageSize.getWidth()
    const margin = 20
    let yPosition = 20

    // Header Section - User Info
    doc.setFontSize(24)
    doc.setFont('helvetica', 'bold')
    const fullName = userProfile.full_name || 'YOUR NAME'
    doc.text(fullName.toUpperCase(), margin, yPosition)

    yPosition += 10
    doc.setFontSize(10)
    doc.setFont('helvetica', 'normal')
    doc.setTextColor(100, 100, 100)
    const title = userProfile.title || 'YOUR TITLE'
    doc.text(title.toUpperCase(), margin, yPosition)

    // Contact Info on the right
    const rightMargin = pageWidth - margin
    doc.setFontSize(9)
    yPosition = 20

    if (userProfile.location) {
      doc.text(userProfile.location, rightMargin, yPosition, { align: 'right' })
      yPosition += 5
    }

    if (userProfile.phone) {
      doc.text(userProfile.phone, rightMargin, yPosition, { align: 'right' })
      yPosition += 5
    }

    if (userProfile.email) {
      doc.text(userProfile.email, rightMargin, yPosition, { align: 'right' })
    }

    // Divider
    yPosition = 45
    doc.setDrawColor(200, 200, 200)
    doc.line(margin, yPosition, pageWidth - margin, yPosition)

    // Cover Letter Content
    yPosition += 10
    doc.setTextColor(0, 0, 0)
    doc.setFontSize(11)
    doc.setFont('helvetica', 'normal')

    let coverLetterText = isEditingCoverLetter ? editedCoverLetter : coverLetter.content

    // Remove any existing signature from the cover letter
    // This handles cases where Claude adds "Sincerely," or "Best regards," etc.
    // Also remove any square brackets that might be placeholders
    coverLetterText = coverLetterText
      .replace(/\n\s*Sincerely,?\s*\n\s*\[Your Name\]\s*$/i, '')
      .replace(/\n\s*Best regards,?\s*\n\s*\[Your Name\]\s*$/i, '')
      .replace(/\n\s*Sincerely,?\s*$/i, '')
      .replace(/\n\s*Best regards,?\s*$/i, '')
      .replace(/\[([^\]]+)\]/g, '$1')  // Remove square brackets but keep the content inside
      .trim()

    const lines = doc.splitTextToSize(coverLetterText, pageWidth - (margin * 2))

    lines.forEach((line: string) => {
      if (yPosition > 280) {
        doc.addPage()
        yPosition = 20
      }
      doc.text(line, margin, yPosition)
      yPosition += 6
    })

    // Add signature at the bottom
    yPosition += 10
    if (yPosition > 270) {
      doc.addPage()
      yPosition = 20
    }

    doc.setFont('helvetica', 'normal')
    doc.setFontSize(11)
    doc.text('Sincerely,', margin, yPosition)
    yPosition += 10
    doc.setFont('helvetica', 'bold')
    doc.text(fullName, margin, yPosition)

    // Save PDF
    const fileName = `Cover_Letter_${coverLetter.company.replace(/\s+/g, '_')}_${coverLetter.role.replace(/\s+/g, '_')}.pdf`
    doc.save(fileName)
  }

  return (
    <>
      <div className="px-8 py-6 border-b border-gray-100">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <h2 className="text-xl font-semibold text-gray-900">Your Applications</h2>
          <div className="flex items-center gap-3 flex-1 sm:flex-initial sm:max-w-md">
            <div className="relative flex-1">
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search applications..."
                className="w-full px-4 py-2.5 pl-11 border border-gray-200 rounded-full focus:ring-2 focus:ring-green-600 focus:border-green-600 text-gray-900 placeholder:text-gray-400 transition-all text-sm"
              />
              <svg
                className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"
                />
              </svg>
            </div>
            {!isAdding && (
              <button
                onClick={() => setIsAdding(true)}
                className="rounded-full bg-gradient-to-r from-green-600 to-green-500 px-6 py-2.5 text-sm font-medium text-white hover:shadow-lg hover:scale-105 transition-all duration-200 whitespace-nowrap"
              >
                + Add
              </button>
            )}
          </div>
        </div>
      </div>

      {initialApplications.length > 0 || isAdding ? (
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="border-b border-gray-100">
                <th className="px-8 py-4 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">
                  Company
                </th>
                <th className="px-8 py-4 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">
                  Role
                </th>
                <th className="px-8 py-4 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">
                  Hiring Manager
                </th>
                <th className="px-8 py-4 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">
                  Status
                </th>
                <th className="px-8 py-4 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">
                  Created
                </th>
                <th className="px-8 py-4 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">
                  Job Link
                </th>
                <th className="px-8 py-4 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">
                  Description
                </th>
                <th className="px-8 py-4 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">
                  Actions
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-50">
              {/* New row for adding */}
              {isAdding && (
                <tr className="bg-green-50/30">
                  <td className="px-8 py-5">
                    <input
                      type="text"
                      value={newApp.company_name}
                      onChange={(e) => setNewApp({ ...newApp, company_name: e.target.value })}
                      placeholder="Company name"
                      className="w-full px-4 py-2.5 border border-gray-200 rounded-xl focus:ring-2 focus:ring-green-600 focus:border-green-600 text-gray-900 placeholder:text-gray-400 transition-all"
                      autoFocus
                    />
                  </td>
                  <td className="px-8 py-5">
                    <input
                      type="text"
                      value={newApp.position}
                      onChange={(e) => setNewApp({ ...newApp, position: e.target.value })}
                      placeholder="Role"
                      className="w-full px-4 py-2.5 border border-gray-200 rounded-xl focus:ring-2 focus:ring-green-600 focus:border-green-600 text-gray-900 placeholder:text-gray-400 transition-all"
                    />
                  </td>
                  <td className="px-8 py-5">
                    <input
                      type="text"
                      value={newApp.hiring_manager}
                      onChange={(e) => setNewApp({ ...newApp, hiring_manager: e.target.value })}
                      placeholder="e.g., John Smith"
                      className="w-full px-4 py-2.5 border border-gray-200 rounded-xl focus:ring-2 focus:ring-green-600 focus:border-green-600 text-gray-900 placeholder:text-gray-400 transition-all"
                    />
                  </td>
                  <td className="px-8 py-5">
                    <select
                      value={newApp.status}
                      onChange={(e) => setNewApp({ ...newApp, status: e.target.value as ApplicationStatus })}
                      className="w-full px-4 py-2.5 border border-gray-200 rounded-xl focus:ring-2 focus:ring-green-600 focus:border-green-600 text-gray-900 transition-all"
                    >
                      <option value="not applied">Not Applied</option>
                      <option value="applied">Applied</option>
                      <option value="screening">Screening</option>
                      <option value="interview">Interview</option>
                      <option value="offer">Offer</option>
                      <option value="rejected">Rejected</option>
                      <option value="accepted">Accepted</option>
                      <option value="withdrawn">Withdrawn</option>
                    </select>
                  </td>
                  <td className="px-8 py-5">
                    <div className="text-sm text-gray-400">-</div>
                  </td>
                  <td className="px-8 py-5">
                    <input
                      type="url"
                      value={newApp.job_url}
                      onChange={(e) => setNewApp({ ...newApp, job_url: e.target.value })}
                      placeholder="https://..."
                      className="w-full px-4 py-2.5 border border-gray-200 rounded-xl focus:ring-2 focus:ring-green-600 focus:border-green-600 text-gray-900 placeholder:text-gray-400 transition-all"
                    />
                  </td>
                  <td className="px-8 py-5">
                    <textarea
                      value={newApp.job_description}
                      onChange={(e) => setNewApp({ ...newApp, job_description: e.target.value })}
                      placeholder="Paste job description..."
                      rows={3}
                      className="w-full px-4 py-2.5 border border-gray-200 rounded-xl focus:ring-2 focus:ring-green-600 focus:border-green-600 text-gray-900 placeholder:text-gray-400 transition-all resize-none"
                    />
                  </td>
                  <td className="px-8 py-5">
                    <div className="flex items-center gap-2">
                      <button
                        onClick={handleAdd}
                        className="px-5 py-2.5 bg-gradient-to-r from-green-600 to-green-500 text-white text-sm font-medium rounded-full hover:shadow-lg hover:scale-105 transition-all duration-200 whitespace-nowrap"
                      >
                        Save
                      </button>
                      <button
                        onClick={handleCancel}
                        className="px-5 py-2.5 bg-gray-100 text-gray-700 text-sm font-medium rounded-full hover:bg-gray-200 transition-all duration-200 whitespace-nowrap"
                      >
                        Cancel
                      </button>
                    </div>
                  </td>
                </tr>
              )}

              {/* Existing applications */}
              {filteredApplications.length > 0 ? (
                filteredApplications.map((app: Application) => (
                  <tr key={app.id} className="hover:bg-gray-50/50 transition-all duration-150">
                    <td className="px-8 py-5">
                      <div className="font-semibold text-gray-900">{app.company_name}</div>
                    </td>
                    <td className="px-8 py-5">
                      <div className="text-sm text-gray-700">{app.position}</div>
                    </td>
                    <td className="px-8 py-5">
                      <div className="text-sm text-gray-600">{app.hiring_manager || '-'}</div>
                    </td>
                    <td className="px-8 py-5">
                      <select
                        value={app.status}
                        onChange={(e) => handleStatusChange(app.id, e.target.value as ApplicationStatus)}
                        disabled={updatingStatus === app.id}
                        className="px-4 py-2 border border-gray-200 rounded-xl text-sm font-medium focus:ring-2 focus:ring-green-600 focus:border-green-600 text-gray-900 disabled:opacity-50 transition-all hover:border-gray-300 cursor-pointer"
                      >
                        <option value="not applied">Not Applied</option>
                        <option value="applied">Applied</option>
                        <option value="screening">Screening</option>
                        <option value="interview">Interview</option>
                        <option value="offer">Offer</option>
                        <option value="rejected">Rejected</option>
                        <option value="accepted">Accepted</option>
                        <option value="withdrawn">Withdrawn</option>
                      </select>
                    </td>
                    <td className="px-8 py-5">
                      <div className="text-sm text-gray-600">
                        {new Date(app.created_at).toLocaleDateString('en-US', {
                          month: 'short',
                          day: 'numeric',
                          year: 'numeric'
                        })}
                      </div>
                    </td>
                    <td className="px-8 py-5 text-sm">
                      {app.job_url ? (
                        <a
                          href={app.job_url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="text-green-700 hover:text-green-800 font-medium inline-flex items-center gap-1.5 hover:underline transition-all"
                        >
                          Open
                          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14" />
                          </svg>
                        </a>
                      ) : (
                        <span className="text-gray-400 text-sm">No link</span>
                      )}
                    </td>
                    <td className="px-8 py-5 text-sm">
                      {app.job_description ? (
                        <button
                          onClick={() => setSelectedDescription({
                            company: app.company_name,
                            role: app.position,
                            description: app.job_description || ''
                          })}
                          className="px-4 py-2 bg-white border border-gray-200 text-gray-700 text-sm font-medium rounded-full hover:bg-gray-50 transition-all duration-200 flex items-center gap-2"
                          title="View job description"
                        >
                          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
                          </svg>
                          View
                        </button>
                      ) : (
                        <span className="text-gray-400 text-sm">No description</span>
                      )}
                    </td>
                    <td className="px-8 py-5">
                      <div className="flex items-center gap-2">
                        <button
                          onClick={() => handleGenerateCoverLetter(app.id, app.company_name, app.position, app.job_description || '', app.hiring_manager || undefined)}
                          disabled={generatingCoverLetter === app.company_name || !app.job_description}
                          className="px-4 py-2 bg-gradient-to-r from-green-600 to-green-500 text-white text-sm font-medium rounded-full hover:shadow-lg hover:scale-105 transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:scale-100 whitespace-nowrap"
                          title={!app.job_description ? "Add job description first" : app.cover_letter ? "Re-generate cover letter" : "Generate cover letter"}
                        >
                          {generatingCoverLetter === app.company_name ? (
                            <span className="flex items-center gap-2">
                              <svg className="animate-spin h-4 w-4" fill="none" viewBox="0 0 24 24">
                                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                              </svg>
                              Generating...
                            </span>
                          ) : (
                            <span className="flex items-center gap-1.5">
                              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                              </svg>
                              {app.cover_letter ? 'Re-generate' : 'Generate'}
                            </span>
                          )}
                        </button>
                        {app.cover_letter && (
                          <button
                            onClick={() => {
                              setCoverLetter({
                                company: app.company_name,
                                role: app.position,
                                content: app.cover_letter || '',
                                applicationId: app.id,
                                jobDescription: app.job_description || '',
                                hiringManager: app.hiring_manager || undefined,
                              })
                              setEditedCoverLetter(app.cover_letter || '')
                            }}
                            className="p-2 text-green-700 hover:text-green-800 hover:bg-green-50 rounded-lg transition-all"
                            title="View saved cover letter"
                          >
                            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
                            </svg>
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))
              ) : (
                !isAdding && (
                  <tr>
                    <td colSpan={8} className="px-8 py-12 text-center">
                      <div className="text-gray-400 text-sm">
                        No applications found matching "{searchQuery}"
                      </div>
                    </td>
                  </tr>
                )
              )}
            </tbody>
          </table>
        </div>
      ) : (
        <div className="p-16 text-center">
          <div className="inline-flex items-center justify-center w-20 h-20 rounded-2xl bg-gradient-to-br from-green-50 to-pink-50 mb-6">
            <span className="text-4xl">📋</span>
          </div>
          <h3 className="text-xl font-semibold text-gray-900 mb-3">No applications yet</h3>
          <p className="text-gray-500 text-base mb-8 max-w-sm mx-auto">Start tracking your job search journey by adding your first application</p>
        </div>
      )}

      {/* Job Description Modal */}
      {selectedDescription && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm" onClick={() => setSelectedDescription(null)}>
          <div className="bg-white rounded-2xl shadow-2xl max-w-3xl w-full max-h-[80vh] overflow-hidden" onClick={(e) => e.stopPropagation()}>
            {/* Modal Header */}
            <div className="px-8 py-6 border-b border-gray-100 flex items-start justify-between">
              <div>
                <h3 className="text-xl font-semibold text-gray-900">{selectedDescription.company}</h3>
                <p className="text-sm text-gray-600 mt-1">{selectedDescription.role}</p>
              </div>
              <button
                onClick={() => setSelectedDescription(null)}
                className="p-2 text-gray-400 hover:text-gray-600 hover:bg-gray-100 rounded-full transition-all"
              >
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            </div>

            {/* Modal Content */}
            <div className="px-8 py-6 overflow-y-auto max-h-[60vh]">
              <div className="prose prose-sm max-w-none">
                <pre className="whitespace-pre-wrap text-sm text-gray-700 font-sans leading-relaxed">
                  {selectedDescription.description}
                </pre>
              </div>
            </div>

            {/* Modal Footer */}
            <div className="px-8 py-4 border-t border-gray-100 flex justify-end">
              <button
                onClick={() => setSelectedDescription(null)}
                className="px-6 py-2.5 bg-gradient-to-r from-green-600 to-green-500 text-white text-sm font-medium rounded-full hover:shadow-lg hover:scale-105 transition-all duration-200"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Cover Letter Modal */}
      {coverLetter && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm" onClick={() => {
          setCoverLetter(null)
          setIsEditingCoverLetter(false)
        }}>
          <div className="bg-white rounded-2xl shadow-2xl max-w-3xl w-full max-h-[85vh] overflow-hidden flex flex-col" onClick={(e) => e.stopPropagation()}>
            {/* Modal Header */}
            <div className="px-8 py-6 border-b border-gray-100 flex items-start justify-between flex-shrink-0">
              <div>
                <h3 className="text-xl font-semibold text-gray-900">Cover Letter</h3>
                <p className="text-sm text-gray-600 mt-1">{coverLetter.role} at {coverLetter.company}</p>
              </div>
              <button
                onClick={() => {
                  setCoverLetter(null)
                  setIsEditingCoverLetter(false)
                }}
                className="p-2 text-gray-400 hover:text-gray-600 hover:bg-gray-100 rounded-full transition-all"
              >
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            </div>

            {/* Modal Content */}
            <div className="px-8 py-6 overflow-y-auto flex-1">
              {isEditingCoverLetter ? (
                <textarea
                  value={editedCoverLetter}
                  onChange={(e) => setEditedCoverLetter(e.target.value)}
                  className="w-full h-full min-h-[300px] px-4 py-3 border border-gray-200 rounded-xl focus:ring-2 focus:ring-green-600 focus:border-green-600 text-gray-900 font-sans text-sm leading-relaxed resize-none"
                />
              ) : (
                <div className="prose prose-sm max-w-none">
                  <pre className="whitespace-pre-wrap text-sm text-gray-700 font-sans leading-relaxed">
                    {coverLetter.content}
                  </pre>
                </div>
              )}
            </div>

            {/* Modal Footer */}
            <div className="px-8 py-5 border-t border-gray-100 flex flex-wrap gap-3 justify-between items-center flex-shrink-0">
              <div className="flex flex-wrap gap-2">
                {isEditingCoverLetter ? (
                  <>
                    <button
                      onClick={handleSaveCoverLetter}
                      className="px-6 py-2.5 bg-gradient-to-r from-green-600 to-green-500 text-white text-sm font-medium rounded-full hover:shadow-lg hover:scale-105 transition-all duration-200"
                    >
                      Save Changes
                    </button>
                    <button
                      onClick={() => {
                        setIsEditingCoverLetter(false)
                        setEditedCoverLetter(coverLetter.content)
                      }}
                      className="px-6 py-2.5 bg-white border border-gray-200 text-gray-700 text-sm font-medium rounded-full hover:bg-gray-50 transition-all duration-200"
                    >
                      Cancel
                    </button>
                  </>
                ) : (
                  <>
                    <button
                      onClick={() => setIsEditingCoverLetter(true)}
                      className="px-6 py-2.5 bg-white border border-gray-200 text-gray-700 text-sm font-medium rounded-full hover:bg-gray-50 transition-all duration-200 flex items-center gap-2"
                    >
                      <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                      </svg>
                      Edit
                    </button>
                    <button
                      onClick={handleRegenerateCoverLetter}
                      disabled={generatingCoverLetter === coverLetter.company}
                      className="px-6 py-2.5 bg-white border border-gray-200 text-gray-700 text-sm font-medium rounded-full hover:bg-gray-50 transition-all duration-200 flex items-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                      <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
                      </svg>
                      {generatingCoverLetter === coverLetter.company ? 'Regenerating...' : 'Regenerate'}
                    </button>
                  </>
                )}
              </div>
              <div className="flex flex-wrap gap-2">
                <button
                  onClick={handleDownloadPDF}
                  className="px-6 py-2.5 bg-white border border-gray-200 text-gray-700 text-sm font-medium rounded-full hover:bg-gray-50 transition-all duration-200 flex items-center gap-2"
                >
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 10v6m0 0l-3-3m3 3l3-3m2 8H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                  </svg>
                  Download PDF
                </button>
                <button
                  onClick={() => {
                    navigator.clipboard.writeText(isEditingCoverLetter ? editedCoverLetter : coverLetter.content)
                    alert('Cover letter copied to clipboard!')
                  }}
                  className="px-6 py-2.5 bg-white border border-gray-200 text-gray-700 text-sm font-medium rounded-full hover:bg-gray-50 transition-all duration-200"
                >
                  Copy
                </button>
                <button
                  onClick={() => {
                    setCoverLetter(null)
                    setIsEditingCoverLetter(false)
                  }}
                  className="px-6 py-2.5 bg-gradient-to-r from-green-600 to-green-500 text-white text-sm font-medium rounded-full hover:shadow-lg hover:scale-105 transition-all duration-200"
                >
                  Close
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  )
}
