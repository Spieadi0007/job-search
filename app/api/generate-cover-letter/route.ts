import { NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase/server'

export async function POST(request: Request) {
  try {
    const { company, role, jobDescription, applicationId, hiringManager } = await request.json()

    // Check if Anthropic API key is configured
    const apiKey = process.env.ANTHROPIC_API_KEY

    if (!apiKey) {
      return NextResponse.json(
        { error: 'Anthropic API key not configured. Please add ANTHROPIC_API_KEY to your .env.local file' },
        { status: 500 }
      )
    }

    // Get user's custom prompt from database
    const supabase = await createClient()
    const { data: { user } } = await supabase.auth.getUser()

    if (!user) {
      return NextResponse.json(
        { error: 'Unauthorized' },
        { status: 401 }
      )
    }

    const { data: userProfile } = await supabase
      .from('users')
      .select('cover_letter_prompt, resume_text')
      .eq('id', user.id)
      .single()

    // Default prompt if user hasn't customized it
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

    // Use custom prompt or default, and replace placeholders
    const promptTemplate = userProfile?.cover_letter_prompt || defaultPrompt
    let prompt = promptTemplate
      .replace(/{company}/g, company)
      .replace(/{role}/g, role)
      .replace(/{jobDescription}/g, jobDescription)
      .replace(/{resume_text}/g, userProfile?.resume_text || '')

    // Add greeting with hiring manager name if provided
    if (hiringManager) {
      prompt = `IMPORTANT: Address the cover letter to "${hiringManager}" instead of "Dear Hiring Manager". Use "Dear ${hiringManager}," as the greeting.\n\n${prompt}`
    }

    // Call Anthropic Claude API to generate cover letter
    const response = await fetch('https://api.anthropic.com/v1/messages', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-api-key': apiKey,
        'anthropic-version': '2023-06-01',
      },
      body: JSON.stringify({
        model: 'claude-3-haiku-20240307',
        max_tokens: 1500,
        messages: [
          {
            role: 'user',
            content: prompt
          }
        ],
      }),
    })

    if (!response.ok) {
      const error = await response.json()
      console.error('Anthropic API error:', error)
      return NextResponse.json(
        { error: 'Failed to generate cover letter' },
        { status: response.status }
      )
    }

    const data = await response.json()
    const coverLetter = data.content[0]?.text

    if (!coverLetter) {
      return NextResponse.json(
        { error: 'No cover letter generated' },
        { status: 500 }
      )
    }

    // Save cover letter to database if applicationId is provided
    if (applicationId) {
      const { error: updateError } = await supabase
        .from('applications')
        .update({ cover_letter: coverLetter })
        .eq('id', applicationId)

      if (updateError) {
        console.error('Error saving cover letter:', updateError)
        // Don't fail the request if saving fails, just log it
      }
    }

    return NextResponse.json({ coverLetter })
  } catch (error) {
    console.error('Error generating cover letter:', error)
    return NextResponse.json(
      { error: 'Failed to generate cover letter' },
      { status: 500 }
    )
  }
}
