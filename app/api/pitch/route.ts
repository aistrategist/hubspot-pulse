import { NextResponse } from 'next/server'
import { AnalyzeResponse, PitchSummary } from '@/lib/types'

export async function POST(request: Request) {
  try {
    const body = await request.json()
    const { url, analysis } = body as { url: string; analysis: AnalyzeResponse }

    if (!analysis) {
      return NextResponse.json(
        { error: 'Analysis data is required' },
        { status: 400 }
      )
    }

    const apiKey = process.env.OPENAI_API_KEY
    if (!apiKey) {
      return NextResponse.json(
        { error: 'OpenAI API key not configured' },
        { status: 500 }
      )
    }

    // Build prompt for pitch generation
    const analysisSummary = {
      url,
      scores: {
        seo: analysis.seoScore,
        conversion: analysis.conversionScore,
        hubspot: analysis.hubspotScore,
        master: Math.round(analysis.seoScore * 0.4 + analysis.conversionScore * 0.35 + analysis.hubspotScore * 0.25),
        band: analysis.benchmarkBand,
      },
      pageType: analysis.pageType,
      topActions: analysis.topActionInsights?.slice(0, 3).map(a => ({
        priority: a.priority,
        area: a.area,
        action: a.action,
        impact: a.impact,
      })) || [],
      hubspotInsights: analysis.hubspotSurgeryInsights?.slice(0, 2).map(i => ({
        label: i.label,
        currentState: i.currentState,
        recommendation: i.recommendation,
      })) || [],
      whatIsWorking: analysis.whatIsWorking,
      whatIsHoldingBack: analysis.whatIsHoldingBack,
    }

    const prompt = `You are an experienced marketing/HubSpot/SEO strategist writing a client-facing summary email.

Based on the following page analysis, create a concise, professional summary that:
- Is punchy, non-technical, and benefit-focused
- Speaks in terms like "strong foundation", "room to grow", etc. (not raw scores)
- Clearly ties insights to the actual data provided

ANALYSIS DATA:
${JSON.stringify(analysisSummary, null, 2)}

Return a JSON object with this exact structure:
{
  "subject": "A compelling email subject line (max 60 chars)",
  "intro": "2-3 sentences summarizing what you looked at and overall impression",
  "findings": "3-5 sentences highlighting the biggest opportunities (SEO/Conversion/HubSpot), grounded in the analysis",
  "recommendation": "3-4 sentences describing a clear 'if you hire us / if we work on this' path, referencing the top actions (P1-P3) in plain language"
}

Do NOT include raw scores in the text. Use descriptive language instead.`

    const openaiResponse = await fetch('https://api.openai.com/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${apiKey}`,
      },
      body: JSON.stringify({
        model: 'gpt-4o-mini',
        messages: [
          {
            role: 'system',
            content: 'You are a professional marketing strategist. Return only valid JSON, no markdown or extra text.',
          },
          {
            role: 'user',
            content: prompt,
          },
        ],
        temperature: 0.7,
        response_format: { type: 'json_object' },
      }),
    })

    if (!openaiResponse.ok) {
      const errorText = await openaiResponse.text()
      console.error('[pitch] OpenAI API error:', openaiResponse.status, errorText)
      return NextResponse.json(
        { error: 'Failed to generate pitch summary' },
        { status: 500 }
      )
    }

    const openaiData = await openaiResponse.json()
    const aiContent = openaiData.choices?.[0]?.message?.content

    if (!aiContent) {
      return NextResponse.json(
        { error: 'Invalid response from OpenAI' },
        { status: 500 }
      )
    }

    // Parse JSON from OpenAI response
    let pitch: PitchSummary
    try {
      const cleanedContent = aiContent.replace(/```json\n?/g, '').replace(/```\n?/g, '').trim()
      pitch = JSON.parse(cleanedContent)
      
      // Validate structure
      if (!pitch.subject || !pitch.intro || !pitch.findings || !pitch.recommendation) {
        return NextResponse.json(
          { error: 'Invalid pitch summary structure' },
          { status: 500 }
        )
      }
    } catch (error) {
      console.error('[pitch] Error parsing OpenAI JSON:', error)
      return NextResponse.json(
        { error: 'Failed to parse pitch summary' },
        { status: 500 }
      )
    }

    return NextResponse.json({ pitch })
  } catch (error) {
    console.error('[pitch] Error:', error)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}

