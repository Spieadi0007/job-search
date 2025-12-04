'use client'

import { useState } from 'react'
import { User } from '@/lib/types/database'

interface ProfileFormProps {
  userProfile: User | null
  email: string
}

export default function ProfileForm({ userProfile, email }: ProfileFormProps) {
  const defaultPrompt = `You are a professional cover letter writer. Write a hyper-personalized, compelling cover letter for the following position:

My Background:
{resume_text}

Company: {company}
Role: {role}

Job Description:
{jobDescription}

Using my background and experience above, write a professional cover letter that:
1. Shows genuine interest in the company and role
2. Highlights relevant skills and experience from my background that match the job description
3. Demonstrates understanding of the role's requirements and how I would be a great fit
4. Is professional yet personable and authentic
5. Is concise (3-4 paragraphs)
6. Does not include placeholder information like [Your Name], [Your Address], etc.
7. Focuses on specific value I can bring to the company based on my experience
8. Uses specific details from both my background and the job description
9. Connects my past achievements to the requirements of this role

Start directly with the greeting (e.g., "Dear Hiring Manager,") and the letter content. Do NOT include a closing signature like "Sincerely," or your name at the end - just end with the final paragraph.`

  const [formData, setFormData] = useState({
    full_name: userProfile?.full_name || '',
    phone: userProfile?.phone || '',
    location: userProfile?.location || '',
    title: userProfile?.title || '',
    cover_letter_prompt: userProfile?.cover_letter_prompt || defaultPrompt,
    resume_text: userProfile?.resume_text || '',
  })
  const [isSaving, setIsSaving] = useState(false)
  const [saveMessage, setSaveMessage] = useState('')

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setIsSaving(true)
    setSaveMessage('')

    try {
      const response = await fetch('/api/update-profile', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(formData),
      })

      if (response.ok) {
        setSaveMessage('Profile updated successfully!')
        setTimeout(() => setSaveMessage(''), 3000)
      } else {
        setSaveMessage('Failed to update profile. Please try again.')
      }
    } catch (error) {
      console.error('Error updating profile:', error)
      setSaveMessage('An error occurred. Please try again.')
    } finally {
      setIsSaving(false)
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <div>
        <label htmlFor="email" className="block text-sm font-medium text-gray-700 mb-2">
          Email
        </label>
        <input
          type="email"
          id="email"
          value={email}
          disabled
          className="w-full px-4 py-2.5 border border-gray-200 rounded-lg bg-gray-50 text-gray-600 cursor-not-allowed"
        />
        <p className="mt-1 text-sm text-gray-500">Your email cannot be changed</p>
      </div>

      <div>
        <label htmlFor="full_name" className="block text-sm font-medium text-gray-700 mb-2">
          Full Name
        </label>
        <input
          type="text"
          id="full_name"
          value={formData.full_name}
          onChange={(e) => setFormData({ ...formData, full_name: e.target.value })}
          className="w-full px-4 py-2.5 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-green-600 focus:border-transparent text-gray-900"
          placeholder="John Doe"
        />
      </div>

      <div>
        <label htmlFor="title" className="block text-sm font-medium text-gray-700 mb-2">
          Professional Title
        </label>
        <input
          type="text"
          id="title"
          value={formData.title}
          onChange={(e) => setFormData({ ...formData, title: e.target.value })}
          className="w-full px-4 py-2.5 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-green-600 focus:border-transparent text-gray-900"
          placeholder="Product Manager"
        />
        <p className="mt-1 text-sm text-gray-500">This will appear in your cover letter PDFs</p>
      </div>

      <div>
        <label htmlFor="location" className="block text-sm font-medium text-gray-700 mb-2">
          Location
        </label>
        <input
          type="text"
          id="location"
          value={formData.location}
          onChange={(e) => setFormData({ ...formData, location: e.target.value })}
          className="w-full px-4 py-2.5 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-green-600 focus:border-transparent text-gray-900"
          placeholder="Paris, France"
        />
      </div>

      <div>
        <label htmlFor="phone" className="block text-sm font-medium text-gray-700 mb-2">
          Phone Number
        </label>
        <input
          type="tel"
          id="phone"
          value={formData.phone}
          onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
          className="w-full px-4 py-2.5 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-green-600 focus:border-transparent text-gray-900"
          placeholder="+33 (0) 7 66 21 23 47"
        />
      </div>

      <div>
        <label htmlFor="resume_text" className="block text-sm font-medium text-gray-700 mb-2">
          Resume / Background Information
        </label>
        <textarea
          id="resume_text"
          value={formData.resume_text}
          onChange={(e) => setFormData({ ...formData, resume_text: e.target.value })}
          className="w-full px-4 py-2.5 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-green-600 focus:border-transparent text-gray-900"
          placeholder="Paste your resume highlights, key skills, experience, and achievements here..."
          rows={12}
        />
        <p className="mt-1 text-sm text-gray-500">
          This information will be automatically included when generating cover letters. You can use plain text or Markdown formatting.
        </p>
      </div>

      <div>
        <label htmlFor="cover_letter_prompt" className="block text-sm font-medium text-gray-700 mb-2">
          Cover Letter Generation Prompt
        </label>
        <textarea
          id="cover_letter_prompt"
          value={formData.cover_letter_prompt}
          onChange={(e) => setFormData({ ...formData, cover_letter_prompt: e.target.value })}
          className="w-full px-4 py-2.5 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-green-600 focus:border-transparent text-gray-900 font-mono text-sm"
          placeholder="Enter your custom prompt..."
          rows={15}
        />
        <p className="mt-1 text-sm text-gray-500">
          Customize the AI prompt for generating cover letters. Use <code className="bg-gray-100 px-1 py-0.5 rounded text-xs">{'{resume_text}'}</code>, <code className="bg-gray-100 px-1 py-0.5 rounded text-xs">{'{company}'}</code>, <code className="bg-gray-100 px-1 py-0.5 rounded text-xs">{'{role}'}</code>, and <code className="bg-gray-100 px-1 py-0.5 rounded text-xs">{'{jobDescription}'}</code> as placeholders.
        </p>
      </div>

      {saveMessage && (
        <div
          className={`p-4 rounded-lg text-sm ${
            saveMessage.includes('success')
              ? 'bg-green-50 text-green-700 border border-green-200'
              : 'bg-red-50 text-red-700 border border-red-200'
          }`}
        >
          {saveMessage}
        </div>
      )}

      <div className="flex justify-end">
        <button
          type="submit"
          disabled={isSaving}
          className="px-6 py-2.5 bg-gradient-to-r from-green-600 to-green-500 text-white rounded-full font-medium hover:opacity-90 transition-opacity disabled:opacity-50 disabled:cursor-not-allowed"
        >
          {isSaving ? 'Saving...' : 'Save Changes'}
        </button>
      </div>
    </form>
  )
}
