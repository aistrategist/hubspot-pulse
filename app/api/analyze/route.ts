import { NextResponse } from 'next/server'
import { AnalyzeResponse, BenchmarkBand } from '@/lib/types'

type ExtractedSignals = {
  title: string | null
  metaDescription: string | null
  h1Text: string | null
  wordCount: number
  internalLinksCount: number
  externalLinksCount: number
  formCount: number
  ctaPhrasesFound: string[]
  hasH1: boolean
  hasForm: boolean
  hasJsonLd: boolean
  hasHubSpotScript: boolean
  hasHubSpotForm: boolean
  isLikelyHubSpotSite: boolean
  htmlSizeBytes: number
  scriptTagCount: number
  imageTagCount: number
  hasViewportMeta: boolean
  genericFormCount: number
  emailLinkCount: number
  phoneLinkCount: number
  meetingLinkCount: number
  chatWidgetDetected: boolean
}

type HeuristicScores = {
  seoScore: number
  conversionScore: number
  hubspotScore: number
  performanceScore: number
  mobileScore: number
  debugSignals: {
    hasH1: boolean
    hasForm: boolean
    hasJsonLd: boolean
    hasHubSpotScript: boolean
    isLikelyHubSpotSite: boolean
    wordCount: number
    internalLinksCount: number
    externalLinksCount: number
    formCount: number
    ctaPhrasesCount: number
    htmlSizeBytes: number
    scriptTagCount: number
    imageTagCount: number
    hasViewportMeta: boolean
    performanceScore: number
    mobileScore: number
  }
}

function extractSignals(html: string, url: string): ExtractedSignals {
  const lowerHtml = html.toLowerCase()
  const lowerUrl = url.toLowerCase()
  
  // Extract title
  const titleMatch = html.match(/<title[^>]*>([^<]+)<\/title>/i)
  const title = titleMatch ? titleMatch[1].trim() : null
  
  // Extract meta description
  const metaDescMatch = html.match(/<meta\s+name=["']description["']\s+content=["']([^"']+)["']/i) ||
                       html.match(/<meta\s+content=["']([^"']+)["']\s+name=["']description["']/i)
  const metaDescription = metaDescMatch ? metaDescMatch[1].trim() : null
  
  // Extract H1 text (first H1)
  const h1Match = html.match(/<h1[^>]*>([^<]+)<\/h1>/i)
  const h1Text = h1Match ? h1Match[1].trim().replace(/\s+/g, ' ') : null
  const hasH1 = h1Text !== null
  
  // Count words (strip HTML tags, count words)
  const textContent = html.replace(/<script[^>]*>[\s\S]*?<\/script>/gi, '')
                          .replace(/<style[^>]*>[\s\S]*?<\/style>/gi, '')
                          .replace(/<[^>]+>/g, ' ')
                          .replace(/\s+/g, ' ')
                          .trim()
  const wordCount = textContent.split(/\s+/).filter(word => word.length > 0).length
  
  // Count links (internal vs external)
  const linkRegex = /<a[^>]+href=["']([^"']+)["'][^>]*>/gi
  const links: string[] = []
  let linkMatch
  while ((linkMatch = linkRegex.exec(html)) !== null) {
    const href = linkMatch[1]
    if (href && !href.startsWith('#') && !href.startsWith('javascript:')) {
      links.push(href)
    }
  }
  
  // Determine base domain from URL
  let baseDomain: string | null = null
  try {
    const urlObj = new URL(url)
    baseDomain = urlObj.hostname.replace(/^www\./, '')
  } catch {
    // Invalid URL, skip domain matching
  }
  
  let internalLinksCount = 0
  let externalLinksCount = 0
  
  for (const link of links) {
    if (link.startsWith('/') || link.startsWith('./') || link.startsWith('../')) {
      internalLinksCount++
    } else if (link.startsWith('http://') || link.startsWith('https://')) {
      try {
        const linkUrl = new URL(link)
        const linkDomain = linkUrl.hostname.replace(/^www\./, '')
        if (baseDomain && linkDomain === baseDomain) {
          internalLinksCount++
        } else {
          externalLinksCount++
        }
      } catch {
        externalLinksCount++
      }
    } else {
      // Relative link
      internalLinksCount++
    }
  }
  
  // Count forms
  const formMatches = html.match(/<form[^>]*>/gi) || []
  const hsFormMatches = html.match(/hs-form|hubspot-form/gi) || []
  const formCount = Math.max(formMatches.length, hsFormMatches.length > 0 ? 1 : 0)
  const hasForm = formCount > 0
  
  // Find CTA phrases
  const ctaPhrases = [
    'get started',
    'contact us',
    'schedule',
    'book now',
    'request a quote',
    'shop now',
    'view inventory'
  ]
  const ctaPhrasesFound: string[] = []
  for (const phrase of ctaPhrases) {
    if (new RegExp(phrase, 'i').test(html)) {
      ctaPhrasesFound.push(phrase)
    }
  }
  
  // Check for JSON-LD
  const hasJsonLd = lowerHtml.includes('application/ld+json')
  
  // Check for HubSpot scripts - more robust detection
  const hubspotScriptPatterns = [
    'js.hs-scripts.com',
    'js.hsforms.net',
    'js.hscollectedforms.net',
    'hs-analytics',
    'hs-scripts',
    'hsforms',
    'hs-form-',
    '<!-- hubspot',
    '<meta name="generator" content="hubspot'
  ]
  const hasHubSpotScript = hubspotScriptPatterns.some(pattern => lowerHtml.includes(pattern))
  
  // Check for HubSpot forms
  const hasHubSpotForm = lowerHtml.includes('hs-form') || 
                        lowerHtml.includes('hubspot-form') ||
                        lowerHtml.includes('hsforms')
  
  // Check if likely HubSpot site - more comprehensive
  const hasHubspotInHtml = lowerHtml.includes('hubspot')
  const hasHubspotInUrl = lowerUrl.includes('hs-sites.com') ||
                         lowerUrl.includes('hubspot.com') ||
                         lowerUrl.includes('hubspotusercontent.com') ||
                         lowerUrl.includes('hs-sites') ||
                         lowerUrl.includes('hubspotpreview') ||
                         lowerUrl.includes('preview.hs-sites')
  const isLikelyHubSpotSite = hasHubSpotScript || hasHubspotInHtml || hasHubspotInUrl
  
  // Extract performance and mobile signals
  const htmlSizeBytes = Buffer.byteLength(html, 'utf8')
  const scriptTagCount = (html.match(/<script/gi) || []).length
  const imageTagCount = (html.match(/<img/gi) || []).length
  const hasViewportMeta = /<meta\s+name=["']viewport["']\s+content=["'][^"']*width\s*=\s*device-width/i.test(html) ||
                          /<meta\s+content=["'][^"']*width\s*=\s*device-width[^"']*["']\s+name=["']viewport["']/i.test(html)
  
  // Extract richer HubSpot-related signals
  // Count generic forms (forms that are NOT clearly HubSpot forms)
  const allFormTags = (html.match(/<form[^>]*>/gi) || []).length
  const genericFormCount = allFormTags - (hasHubSpotForm ? 1 : 0)
  
  // Count email links
  const emailLinkCount = (html.match(/mailto:/gi) || []).length
  
  // Count phone links
  const phoneLinkCount = (html.match(/tel:/gi) || []).length
  
  // Count meeting links (common meeting tools)
  const meetingPatterns = [
    'meetings.hubspot.com',
    'calendly.com',
    'cal.com',
    'acuityscheduling.com',
    'youcanbook.me',
    'hubspot.com/meetings/',
    'hubspot.com/scheduler'
  ]
  let meetingLinkCount = 0
  for (const pattern of meetingPatterns) {
    const matches = html.match(new RegExp(pattern.replace(/\./g, '\\.'), 'gi'))
    if (matches) {
      meetingLinkCount += matches.length
    }
  }
  
  // Detect chat widgets
  const chatPatterns = [
    'hubspotchat',
    'hs-chat',
    'drift-widget',
    'intercomSettings',
    'intercom',
    'zendesk-chat',
    'livechat',
    'crisp-chatbox',
    'tawk.to'
  ]
  const chatWidgetDetected = chatPatterns.some(pattern => lowerHtml.includes(pattern))
  
  return {
    title,
    metaDescription,
    h1Text,
    wordCount,
    internalLinksCount,
    externalLinksCount,
    formCount,
    ctaPhrasesFound,
    hasH1,
    hasForm,
    hasJsonLd,
    hasHubSpotScript,
    hasHubSpotForm,
    isLikelyHubSpotSite,
    htmlSizeBytes,
    scriptTagCount,
    imageTagCount,
    hasViewportMeta,
    genericFormCount,
    emailLinkCount,
    phoneLinkCount,
    meetingLinkCount,
    chatWidgetDetected,
  }
}

function simpleHeuristicScoring(signals: ExtractedSignals): HeuristicScores {
  // SEO Score - start at 60
  let seoScore = 60
  if (signals.hasH1) seoScore += 10
  if (signals.metaDescription) seoScore += 10
  if (signals.hasJsonLd) seoScore += 5
  if (signals.wordCount >= 800) seoScore += 5
  if (signals.wordCount < 300) seoScore -= 10
  if (signals.internalLinksCount < 3) seoScore -= 5
  
  // Conversion Score - start at 50
  let conversionScore = 50
  if (signals.formCount >= 1) conversionScore += 10
  if (signals.ctaPhrasesFound.length >= 1) conversionScore += 10
  // Check for trust signals (phone, email patterns)
  const hasPhone = /\b\d{3}[-.]?\d{3}[-.]?\d{4}\b/.test(signals.title || '') ||
                   /\b\d{3}[-.]?\d{3}[-.]?\d{4}\b/.test(signals.metaDescription || '')
  const hasEmail = /\b[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Z|a-z]{2,}\b/.test(signals.title || '') ||
                   /\b[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Z|a-z]{2,}\b/.test(signals.metaDescription || '')
  if (hasPhone || hasEmail) conversionScore += 5
  if (signals.formCount === 0 && signals.ctaPhrasesFound.length === 0) conversionScore -= 10
  
  // HubSpot Score - start at 0
  let hubspotScore = 0
  if (signals.hasHubSpotScript) hubspotScore += 30
  if (signals.hasHubSpotForm) hubspotScore += 20
  if (signals.isLikelyHubSpotSite) hubspotScore += 10
  // Cap at 100
  hubspotScore = Math.min(100, hubspotScore)
  
  // Performance Score - start at 80
  let performanceScore = 80
  if (signals.htmlSizeBytes > 600_000) performanceScore -= 10
  if (signals.htmlSizeBytes > 1_200_000) performanceScore -= 10
  if (signals.scriptTagCount > 20) performanceScore -= 10
  if (signals.imageTagCount > 50) performanceScore -= 10
  performanceScore = Math.max(0, Math.min(100, performanceScore))
  
  // Mobile Score - start at 70
  let mobileScore = 70
  if (!signals.hasViewportMeta) {
    mobileScore = 25
  } else if (signals.hasViewportMeta && signals.wordCount > 400) {
    mobileScore += 5
  }
  mobileScore = Math.max(0, Math.min(100, mobileScore))
  
  // Clamp all scores to [0, 100]
  seoScore = Math.max(0, Math.min(100, seoScore))
  conversionScore = Math.max(0, Math.min(100, conversionScore))
  hubspotScore = Math.max(0, Math.min(100, hubspotScore))
  
  return {
    seoScore,
    conversionScore,
    hubspotScore,
    performanceScore,
    mobileScore,
    debugSignals: {
      hasH1: signals.hasH1,
      hasForm: signals.hasForm,
      hasJsonLd: signals.hasJsonLd,
      hasHubSpotScript: signals.hasHubSpotScript,
      isLikelyHubSpotSite: signals.isLikelyHubSpotSite,
      wordCount: signals.wordCount,
      internalLinksCount: signals.internalLinksCount,
      externalLinksCount: signals.externalLinksCount,
      formCount: signals.formCount,
      ctaPhrasesCount: signals.ctaPhrasesFound.length,
      htmlSizeBytes: signals.htmlSizeBytes,
      scriptTagCount: signals.scriptTagCount,
      imageTagCount: signals.imageTagCount,
      hasViewportMeta: signals.hasViewportMeta,
      performanceScore,
      mobileScore,
      genericFormCount: signals.genericFormCount,
      emailLinkCount: signals.emailLinkCount,
      phoneLinkCount: signals.phoneLinkCount,
      meetingLinkCount: signals.meetingLinkCount,
      chatWidgetDetected: signals.chatWidgetDetected,
    },
  }
}

function calculateMasterScore(seoScore: number, conversionScore: number, hubspotScore: number): number {
  return Math.round(seoScore * 0.4 + conversionScore * 0.35 + hubspotScore * 0.25)
}

function calculateBenchmarkBand(masterScore: number): BenchmarkBand {
  if (masterScore < 50) return 'below_average'
  if (masterScore < 75) return 'average'
  return 'above_average'
}

type RawHeading = { level: "h1" | "h2" | "h3"; text: string }

function extractHeadings(html: string): RawHeading[] {
  const headings: RawHeading[] = []
  
  // Extract H1 (limit to first 1)
  const h1Regex = /<h1[^>]*>([^<]+)<\/h1>/gi
  let h1Match
  let h1Count = 0
  while ((h1Match = h1Regex.exec(html)) !== null && h1Count < 1) {
    const text = h1Match[1]
      .replace(/<[^>]+>/g, '') // Strip any nested tags
      .replace(/&nbsp;/g, ' ')
      .replace(/&amp;/g, '&')
      .replace(/&lt;/g, '<')
      .replace(/&gt;/g, '>')
      .replace(/&quot;/g, '"')
      .replace(/\s+/g, ' ')
      .trim()
    if (text) {
      headings.push({ level: 'h1', text })
      h1Count++
    }
  }
  
  // Extract H2 (limit to first 5)
  const h2Regex = /<h2[^>]*>([^<]+)<\/h2>/gi
  let h2Match
  let h2Count = 0
  while ((h2Match = h2Regex.exec(html)) !== null && h2Count < 5) {
    const text = h2Match[1]
      .replace(/<[^>]+>/g, '')
      .replace(/&nbsp;/g, ' ')
      .replace(/&amp;/g, '&')
      .replace(/&lt;/g, '<')
      .replace(/&gt;/g, '>')
      .replace(/&quot;/g, '"')
      .replace(/\s+/g, ' ')
      .trim()
    if (text) {
      headings.push({ level: 'h2', text })
      h2Count++
    }
  }
  
  // Extract H3 (limit to first 5)
  const h3Regex = /<h3[^>]*>([^<]+)<\/h3>/gi
  let h3Match
  let h3Count = 0
  while ((h3Match = h3Regex.exec(html)) !== null && h3Count < 5) {
    const text = h3Match[1]
      .replace(/<[^>]+>/g, '')
      .replace(/&nbsp;/g, ' ')
      .replace(/&amp;/g, '&')
      .replace(/&lt;/g, '<')
      .replace(/&gt;/g, '>')
      .replace(/&quot;/g, '"')
      .replace(/\s+/g, ' ')
      .trim()
    if (text) {
      headings.push({ level: 'h3', text })
      h3Count++
    }
  }
  
  return headings
}

function extractCtaCandidates(html: string): string[] {
  const actionWords = ['get', 'book', 'schedule', 'request', 'view', 'shop', 'start', 'join', 'download', 'contact', 'call', 'apply', 'buy', 'order', 'sign', 'register', 'subscribe', 'learn', 'explore', 'discover', 'try', 'claim', 'find', 'search']
  
  // Extract text from <a> and <button> tags
  const linkMatches: string[] = []
  const buttonMatches: string[] = []
  
  // Extract from <a> tags
  const linkRegex = /<a[^>]*>([^<]+)<\/a>/gi
  let linkMatch
  while ((linkMatch = linkRegex.exec(html)) !== null) {
    const text = linkMatch[1].trim()
    if (text) {
      linkMatches.push(text)
    }
  }
  
  // Extract from <button> tags
  const buttonRegex = /<button[^>]*>([^<]+)<\/button>/gi
  let buttonMatch
  while ((buttonMatch = buttonRegex.exec(html)) !== null) {
    const text = buttonMatch[1].trim()
    if (text) {
      buttonMatches.push(text)
    }
  }
  
  // Also check for text inside elements with CTA-like classes/ids
  const ctaClassRegex = /<(?:a|button|div|span)[^>]*(?:class|id)=["'][^"']*(?:cta|button|btn|action|call-to-action)[^"']*["'][^>]*>([^<]+)</gi
  let ctaClassMatch
  while ((ctaClassMatch = ctaClassRegex.exec(html)) !== null) {
    const text = ctaClassMatch[1].trim()
    if (text) {
      linkMatches.push(text)
    }
  }
  
  // Combine and clean
  const allCandidates = [...linkMatches, ...buttonMatches]
  const cleaned: string[] = []
  
  for (const candidate of allCandidates) {
    // Strip HTML tags if any
    const stripped = candidate.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim()
    
    // Filter by length and action words
    if (stripped.length >= 3 && stripped.length <= 60) {
      const lowerStripped = stripped.toLowerCase()
      const hasActionWord = actionWords.some(word => lowerStripped.includes(word))
      
      if (hasActionWord) {
        cleaned.push(stripped)
      }
    }
  }
  
  // Deduplicate and limit
  const unique = Array.from(new Set(cleaned))
  return unique.slice(0, 8)
}

function getFallbackHtml(originalUrl: string): string {
  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="description" content="Sample page for HubSpot hub analysis testing">
  <title>HubSpot Resource Hub - Sample Page</title>
  <script type="application/ld+json">
  {
    "@context": "https://schema.org",
    "@type": "WebPage",
    "name": "Resource Hub",
    "description": "A comprehensive resource hub for HubSpot users"
  }
  </script>
  <script src="https://js.hs-scripts.com/123456.js"></script>
</head>
<body>
  <h1>Welcome to Our Resource Hub</h1>
  <p>This is a sample page for testing the HubPulse analyzer.</p>
  <form class="hs-form" action="/submit" method="post">
    <input type="email" name="email" placeholder="Enter your email">
    <button type="submit">Get Started</button>
  </form>
  <div>
    <a href="/contact" class="btn">Contact Us</a>
    <a href="/schedule">Schedule a Demo</a>
  </div>
  <div class="testimonials">
    <p>Great service!</p>
  </div>
</body>
</html>`
}

export async function POST(request: Request) {
  try {
    // Check for OpenAI API key
    const openaiApiKey = process.env.OPENAI_API_KEY
    if (!openaiApiKey) {
      console.error('[analyze] OPENAI_API_KEY is missing')
      return NextResponse.json({ error: 'OpenAI API key is not configured' }, { status: 500 })
    }

    // Parse request body
    const { url } = await request.json()
    if (!url || typeof url !== 'string') {
      return NextResponse.json({ error: 'URL is required' }, { status: 400 })
    }

    // Fetch HTML from URL
    let html: string = ''
    let usingFallback = false
    
    // Try multiple fetch strategies to avoid 403 errors
    const fetchStrategies = [
      // Strategy 1: Minimal headers (most compatible)
      {
        headers: {
          'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36',
          'Accept': 'text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8',
          'Accept-Language': 'en-US,en;q=0.9',
        },
      },
      // Strategy 2: Full browser headers
      {
        headers: {
          'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36',
          'Accept': 'text/html,application/xhtml+xml,application/xml;q=0.9,image/webp,image/apng,*/*;q=0.8',
          'Accept-Language': 'en-US,en;q=0.9',
          'Referer': 'https://www.google.com/',
          'Upgrade-Insecure-Requests': '1',
        },
      },
      // Strategy 3: Even simpler
      {
        headers: {
          'User-Agent': 'Mozilla/5.0 (compatible; MSIE 10.0; Windows NT 6.1; Trident/6.0)',
        },
      },
    ]

    let lastError: Error | null = null
    for (let i = 0; i < fetchStrategies.length; i++) {
      try {
        const strategy = fetchStrategies[i]
        console.log(`[analyze] Trying fetch strategy ${i + 1} for ${url}`)
        
        const response = await fetch(url, {
          ...strategy,
          redirect: 'follow',
          // Add timeout to prevent hanging
          signal: AbortSignal.timeout(10000), // 10 second timeout
        })
        
        if (response.ok) {
          html = await response.text()
          console.log(`[analyze] Successfully fetched ${url} using strategy ${i + 1}`)
          break
        } else {
          const errorText = await response.text().catch(() => '')
          console.warn(`[analyze] Strategy ${i + 1} failed with ${response.status}: ${errorText.substring(0, 100)}`)
          if (i === fetchStrategies.length - 1) {
            // Last strategy failed, use fallback
            throw new Error(`All fetch strategies failed. Last status: ${response.status}`)
          }
        }
      } catch (error) {
        lastError = error instanceof Error ? error : new Error(String(error))
        console.warn(`[analyze] Strategy ${i + 1} error:`, lastError.message)
        
        if (i === fetchStrategies.length - 1) {
          // All strategies failed, use fallback
          console.warn('[analyze] All fetch strategies failed, using fallback HTML for testing')
          usingFallback = true
          html = getFallbackHtml(url)
        }
        // Continue to next strategy
      }
    }
    
    // If we still don't have HTML (shouldn't happen, but safety check)
    if (!html) {
      console.warn('[analyze] No HTML retrieved, using fallback')
      usingFallback = true
      html = getFallbackHtml(url)
    }

    // Extract signals from HTML
    const signals = extractSignals(html, url)
    
    // Extract CTA candidates
    const ctaCandidates = extractCtaCandidates(html)
    
    // Extract headings
    const headings = extractHeadings(html)
    
    // Calculate heuristic scores
    const heuristicScores = simpleHeuristicScoring(signals)
    const masterScore = calculateMasterScore(
      heuristicScores.seoScore,
      heuristicScores.conversionScore,
      heuristicScores.hubspotScore
    )
    const benchmarkBand = calculateBenchmarkBand(masterScore)

    // Truncate HTML for OpenAI (keep first ~6000 chars)
    const truncatedHtml = html.slice(0, 6000)

    // Build the grounded prompt
    const signalsJson = JSON.stringify({
      url,
      seoScore: heuristicScores.seoScore,
      conversionScore: heuristicScores.conversionScore,
      hubspotScore: heuristicScores.hubspotScore,
      masterScore,
      benchmarkBand,
      performanceScore: heuristicScores.performanceScore,
      mobileScore: heuristicScores.mobileScore,
      ctaCandidates: ctaCandidates,
      headings: headings,
      actionHints: {
        seoScore: heuristicScores.seoScore,
        conversionScore: heuristicScores.conversionScore,
        hubspotScore: heuristicScores.hubspotScore,
        hasHubSpotScript: signals.hasHubSpotScript,
        isLikelyHubSpotSite: signals.isLikelyHubSpotSite,
      },
      hubspotSignals: {
        hasHubSpotScript: signals.hasHubSpotScript,
        isLikelyHubSpotSite: signals.isLikelyHubSpotSite,
        genericFormCount: signals.genericFormCount,
        emailLinkCount: signals.emailLinkCount,
        phoneLinkCount: signals.phoneLinkCount,
        meetingLinkCount: signals.meetingLinkCount,
        chatWidgetDetected: signals.chatWidgetDetected,
      },
      signals: {
        title: signals.title,
        metaDescription: signals.metaDescription,
        h1Text: signals.h1Text,
        wordCount: signals.wordCount,
        internalLinksCount: signals.internalLinksCount,
        externalLinksCount: signals.externalLinksCount,
        formCount: signals.formCount,
        ctaPhrasesFound: signals.ctaPhrasesFound,
        hasH1: signals.hasH1,
        hasForm: signals.hasForm,
        hasJsonLd: signals.hasJsonLd,
        hasHubSpotScript: signals.hasHubSpotScript,
        hasHubSpotForm: signals.hasHubSpotForm,
        isLikelyHubSpotSite: signals.isLikelyHubSpotSite,
        htmlSizeBytes: signals.htmlSizeBytes,
        scriptTagCount: signals.scriptTagCount,
        imageTagCount: signals.imageTagCount,
        hasViewportMeta: signals.hasViewportMeta,
      },
    }, null, 2)

    const openaiPrompt = `You are analyzing a web page for SEO, conversion optimization, and HubSpot implementation. Your role is to provide a consultative audit that explains what-is vs what-could-be.

CRITICAL INSTRUCTIONS:
- You MUST base your analysis ONLY on the numeric scores and signals provided below.
- Do NOT guess about things that are not in the signals.
- If something is not clearly present, say "Not detected" or "Not enough data", instead of assuming perfection.
- All descriptions MUST reference the actual numeric scores and signals provided. Do NOT assume perfection. If a signal is missing, say "Not detected" or "Not enough data" rather than inventing details.

INPUT DATA:
${signalsJson}

HTML CONTENT (truncated, for context only):
${truncatedHtml}

HANDLING HUBSPOT DETECTION (BE PROBABILISTIC, NOT ABSOLUTE):
If signals.hasHubSpotScript === false AND signals.isLikelyHubSpotSite === false:
- Set pageType to something like "No HubSpot scripts detected" or "Non-HubSpot page (no HubSpot signatures found)".
- In pageTypeExplanation, say: "No HubSpot scripts or signatures detected in the HTML. This page likely is not running on HubSpot, or the HubSpot integration is not visible from this markup."
- Be transparent and probabilistic - do NOT confidently assert the entire tech stack.
- In the HubSpot Execution section (hubspotFindings):
  - Focus on the absence of HubSpot features.
  - Do NOT talk as if HubSpot is integrated.
  - Say clearly "No HubSpot scripts or features detected. This page appears to be on a non-HubSpot stack, or HubSpot integration is not visible in the markup."

If EITHER signals.hasHubSpotScript is true OR signals.isLikelyHubSpotSite is true:
- Treat it as "HubSpot-powered or at least HubSpot-integrated".
- Set pageType to something like "HubSpot-powered page" or "HubSpot CMS page" or "HubSpot-integrated page".
- Then you can describe HubSpot execution quality.
- Talk about which HubSpot elements were detected and what is missing.

REQUIRED FORMAT FOR ALL RESPONSES:

1. SUB-RANKER DESCRIPTIONS (for ALL subRankers in seoFindings, conversionFindings, hubspotFindings):
   Every description MUST follow this structure in a single short paragraph:
   - "Current state: [describe what exists now based on signals]"
   - "Why it matters: [explain the business/technical impact]"
   - "What could be improved: [specific next-level opportunity]"
   
   Example: "Current state: Your H1 and title align well with the page topic. Why it matters: Clear on-page structure helps search engines and users quickly understand relevance. What could be improved: Add more supporting H2/H3 sections to deepen coverage on your key topics."

2. HEADLINE BULLETS (for headlineBullets in seoFindings, conversionFindings, hubspotFindings):
   Each bullet MUST explicitly contrast current vs potential:
   - Format: "Current: [what exists] | Opportunity: [what could be]"
   
   Example: "Current: Strong internal linking between core pages. | Opportunity: Add links from this hub to 3–5 more high-intent conversion pages."

3. WHAT IS WORKING:
   Each string MUST start with:
   - "Current strength: [description]"

4. WHAT IS HOLDING BACK:
   Each string MUST start with:
   - "Current blocker: [description]"

5. TOP ACTIONS:
   Each string MUST follow:
   - "Action: [specific action] → Impact: [expected outcome]"
   
   Example: "Action: Move a clear CTA above the fold. → Impact: Increases the percentage of visitors who see a lead-gen offer without scrolling."

6. MASTER SUMMARY:
   Must be 2-3 sentences:
   - First sentence: describe the overall "what-is" state of the hub based on the scores.
   - Second/third sentences: describe the high-level "what-could-be" if the top blockers are addressed.
   - After describing the current state, briefly describe how the masterScore could improve IF the top 1-2 HubSpot-related actions are implemented (e.g., "If you implement the top HubSpot recommendations, your HubSpot score could realistically move from 40 toward 70+ over time.").
   - Do NOT invent precise numbers; just provide a short "future state" sentence that ties to the HubSpot actions.

SCORE-BASED ANALYSIS GUIDELINES:

SEO Analysis (seoScore):
- Ground all descriptions in the actual signals: title, metaDescription, h1Text, wordCount, internalLinksCount, hasJsonLd, etc.
- seoFindings.subRankers.performance.score MUST equal ${heuristicScores.performanceScore}
- Reference htmlSizeBytes (${signals.htmlSizeBytes}), scriptTagCount (${signals.scriptTagCount}), imageTagCount (${signals.imageTagCount}) in performance description.

Conversion Analysis (conversionScore):
- Ground all descriptions in formCount, ctaPhrasesFound array, and trust signals.
- conversionFindings.subRankers.mobileExperience.score MUST equal ${heuristicScores.mobileScore}
- Reference hasViewportMeta (${signals.hasViewportMeta}) and wordCount (${signals.wordCount}) in mobileExperience description.

CTA SURGERY ANALYSIS:
- The ctaCandidates array contains CTA texts extracted from the page (from <a> and <button> tags).
- You MUST generate ctaInsights array based on these candidates.
- For each CTA candidate (up to 5-8), generate:
  - text: the original CTA text exactly as found
  - rating: a numeric score 0-100 (evaluate based on clarity, action-oriented language, benefit/urgency, specificity)
  - strength: "weak" if rating < 50, "ok" if 50-74, "strong" if 75+
  - comment: 1-2 sentences following "Current state: ... Why it matters: ... What could be improved: ..." pattern
  - suggestion: 1 alternative CTA that would be stronger (more specific, benefit-focused, or action-oriented)
- Ground comments in the actual CTA text, not generic fluff.
- If ctaCandidates is empty, return an empty array for ctaInsights.

HEADING SURGERY ANALYSIS:
- The headings array contains actual H1, H2, and H3 headings extracted from the page.
- You MUST generate headingInsights array based on these headings.
- For each heading in the headings array, generate:
  - level: same as the input level ("h1", "h2", or "h3")
  - text: same as the input text (exact heading text)
  - rating: 0-100 (evaluate based on clarity, keyword targeting, user intent alignment, specificity)
  - role: "primary" for the main H1, "supporting" for H2/H3
  - comment: a short paragraph following "Current state: ... Why it matters: ... What could be improved: ..." pattern
  - suggestion: a stronger headline that better targets the likely intent and locale if appropriate
- Do NOT invent headings that don't exist; only critique the ones provided in the headings array.
- Ground comments in the actual heading text, not generic fluff.

CONTENT GAP ANALYSIS:
- Based on the headings array and overall signals (wordCount, internalLinksCount, etc.), infer 3-7 concrete content opportunities that would strengthen this page as a hub.
- You MUST generate contentGapInsights array.
- For each content gap, return:
  - topic: a clear, specific topic (e.g., "Financing used cars with bad credit in Buffalo", not generic like "More content")
  - importance: "high" | "medium" | "low" based on how critical this gap is for the page's purpose
  - reason: why this topic matters for this page's likely intent and audience (be specific)
  - recommendedPlacement: how to add it (e.g., "New H2 section under the main guide", "Add to FAQ block at bottom", "Sidebar module", etc.)
- These must be realistic and aligned with the page's apparent topic based on the headings and URL.
- Do NOT suggest random or generic topics that don't fit the page's context.

HubSpot Execution Analysis (hubspotScore):
- If hubspotScore is 0 and no HubSpot signals: Clearly explain this is a non-HubSpot page.
- If hubspotScore > 0: Describe which HubSpot elements were detected and what's missing.

HUBSPOT SURGERY ANALYSIS:
- Use hubspotSignals, the hubspotScore, and the existing conversion/HUBSPOT sub-rankers to produce 3-6 hubspotSurgeryInsights.
- For each insight:
  - feature: one of:
    - "forms" when talking about generic or HubSpot forms
    - "ctas" when talking about CTAs that should be managed in HubSpot
    - "tracking" for missing tracking script / analytics
    - "meetings" for booking/meeting flows
    - "chat" for live chat / bot opportunities
    - "lists" or "workflows" when talking about automation / segmentation
    - "other" if it doesn't fit neatly
  - label: a user-facing label, e.g. "Lead Capture Forms", "Meeting Scheduling", "Chat & Engagement"
  - currentState: a short sentence describing exactly what is true on this page, grounded in the signals.
    Example: "There is one generic contact form and no HubSpot forms or meetings links."
  - recommendation: a concrete next step that can be implemented in HubSpot, ideally mentioning:
    e.g. "Replace the existing contact form with a HubSpot form and sync it to a 'MQL – Contact Request' list."
  - priority: 1-5 where 1 = highest priority. Make sure at least one item has priority 1 and the list is sorted ascending by priority.
  - severity:
    - "warning" when this is a critical gap or misconfiguration
    - "missed-opportunity" when it's meaningful but not critical
    - "nice-to-have" for minor enhancements
- Ground each currentState strictly in the signals and scores (do NOT hallucinate HubSpot features that do not exist).
- If there is clearly no HubSpot integration but there are generic forms and email links, focus recommendations on where HubSpot should be plugged in (forms, tracking, basic workflows).
- If HubSpot is clearly present, focus on tightening usage rather than generic "add HubSpot" advice.

TOP ACTIONS ANALYSIS:
- You MUST populate topActionInsights as an array of 3-5 actions.
- Each TopActionInsight must have:
  - id: a short slug-like string based on the action, e.g. 'add-hubspot-forms', 'improve-h1-keywords', 'add-viewport-meta'
  - area: one of 'seo', 'conversion', 'hubspot', 'performance', 'content', or 'other'
  - priority: 1 for highest priority, 2 for the next, etc. (no duplicates, sorted ascending 1-5)
  - action: a concise imperative, e.g. 'Add HubSpot forms to key lead-gen pages'
  - impact: a concise description of the expected impact, e.g. 'Improves lead capture and enables lifecycle tracking.'
- Choose actions that are clearly grounded in the scores and signals provided in actionHints.
- Example: if hubspotScore is 0 but isLikelyHubSpotSite is false, a high-priority action should be 'Integrate HubSpot (or another CRM) to capture and nurture leads.' rather than something generic.
- Top actions MUST be consistent with the scores and signals (do NOT recommend HubSpot-specific actions for non-HubSpot sites unless integrating a CRM is the explicit recommendation).
- Make sure topActionInsights is sorted by ascending priority (1, 2, 3, etc.).

Return a JSON object that matches this exact structure (no markdown, no backticks, just pure JSON):
{
  "pageType": "string describing the page type",
  "pageTypeExplanation": "brief explanation of why this page type was detected",
  "masterSummary": "2-3 sentences: first = what-is state, second/third = what-could-be",
  "whatIsWorking": ["Current strength: ...", "Current strength: ..."],
  "whatIsHoldingBack": ["Current blocker: ...", "Current blocker: ..."],
  "topActions": ["Action: ... → Impact: ...", "Action: ... → Impact: ...", "Action: ... → Impact: ..."],
  "seoFindings": {
    "headlineBullets": ["Current: ... | Opportunity: ...", "Current: ... | Opportunity: ..."],
    "subRankers": {
      "onPageStructure": {"score": 0-100, "description": "Current state: ... Why it matters: ... What could be improved: ..."},
      "internalLinking": {"score": 0-100, "description": "Current state: ... Why it matters: ... What could be improved: ..."},
      "structuredData": {"score": 0-100, "description": "Current state: ... Why it matters: ... What could be improved: ..."},
      "performance": {"score": ${heuristicScores.performanceScore}, "description": "Current state: ... Why it matters: ... What could be improved: ..."}
    }
  },
  "conversionFindings": {
    "headlineBullets": ["Current: ... | Opportunity: ...", "Current: ... | Opportunity: ..."],
    "subRankers": {
      "ctaPlacement": {"score": 0-100, "description": "Current state: ... Why it matters: ... What could be improved: ..."},
      "formFriction": {"score": 0-100, "description": "Current state: ... Why it matters: ... What could be improved: ..."},
      "trustSignals": {"score": 0-100, "description": "Current state: ... Why it matters: ... What could be improved: ..."},
      "mobileExperience": {"score": ${heuristicScores.mobileScore}, "description": "Current state: ... Why it matters: ... What could be improved: ..."}
    }
  },
  "hubspotFindings": {
    "headlineBullets": ["Current: ... | Opportunity: ...", "Current: ... | Opportunity: ..."],
    "subRankers": {
      "hubspotFormsUsage": {"score": 0-100, "description": "Current state: ... Why it matters: ... What could be improved: ..."},
      "hubspotCTAsUsage": {"score": 0-100, "description": "Current state: ... Why it matters: ... What could be improved: ..."},
      "bookingFlow": {"score": 0-100, "description": "Current state: ... Why it matters: ... What could be improved: ..."},
      "automationReadiness": {"score": 0-100, "description": "Current state: ... Why it matters: ... What could be improved: ..."}
    }
  },
  "ctaInsights": [
    {
      "text": "CTA text from ctaCandidates",
      "rating": 0-100,
      "strength": "weak" | "ok" | "strong",
      "comment": "Current state: ... Why it matters: ... What could be improved: ...",
      "suggestion": "Improved CTA copy"
    }
  ],
  "headingInsights": [
    {
      "level": "h1" | "h2" | "h3",
      "text": "Heading text from headings array",
      "rating": 0-100,
      "role": "primary" | "supporting",
      "comment": "Current state: ... Why it matters: ... What could be improved: ...",
      "suggestion": "Improved headline text"
    }
  ],
  "contentGapInsights": [
    {
      "topic": "Specific topic that would strengthen the page",
      "importance": "high" | "medium" | "low",
      "reason": "Why this topic matters for this page's intent and audience",
      "recommendedPlacement": "How to add it (e.g., 'New H2 section', 'FAQ block', etc.)"
    }
  ],
  "topActionInsights": [
    {
      "id": "action-slug",
      "area": "seo" | "conversion" | "hubspot" | "performance" | "content" | "other",
      "priority": 1 | 2 | 3 | 4 | 5,
      "action": "Concise action description",
      "impact": "Expected impact description"
    }
  ],
  "hubspotSurgeryInsights": [
    {
      "feature": "forms" | "ctas" | "tracking" | "meetings" | "chat" | "lists" | "workflows" | "other",
      "label": "User-facing label",
      "currentState": "What is true on this page right now",
      "recommendation": "Concrete next step in HubSpot",
      "priority": 1 | 2 | 3 | 4 | 5,
      "severity": "warning" | "missed-opportunity" | "nice-to-have"
    }
  ]
}

FINAL REMINDERS:
- Every sub-ranker description MUST follow the "Current state / Why it matters / What could be improved" pattern.
- Every headlineBullets item MUST follow the "Current: ... | Opportunity: ..." pattern.
- Every whatIsWorking item MUST start with "Current strength: ..." and every whatIsHoldingBack item MUST start with "Current blocker: ...".
- Every topActions item MUST follow "Action: ... → Impact: ...".
- All descriptions MUST reference the actual numeric scores and signals provided. Do NOT assume perfection.

Return ONLY the JSON object, no other text.`

    let openaiResponse: Response
    try {
      openaiResponse = await fetch('https://api.openai.com/v1/chat/completions', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${openaiApiKey}`,
        },
        body: JSON.stringify({
          model: 'gpt-4o-mini',
          messages: [
            {
              role: 'system',
              content: 'You are a technical SEO and conversion optimization expert. Return only valid JSON, no markdown formatting. Base all analysis strictly on the provided signals and scores.',
            },
            {
              role: 'user',
              content: openaiPrompt,
            },
          ],
          temperature: 0.7,
          response_format: { type: 'json_object' },
        }),
      })
    } catch (error) {
      console.error('[analyze] Error calling OpenAI API:', error)
      return NextResponse.json(
        { error: 'Failed to call OpenAI API' },
        { status: 500 }
      )
    }

    if (!openaiResponse.ok) {
      const errorText = await openaiResponse.text()
      console.error('[analyze] OpenAI API error:', openaiResponse.status, errorText)
      return NextResponse.json(
        { error: 'OpenAI API request failed' },
        { status: 500 }
      )
    }

    const openaiData = await openaiResponse.json()
    const aiContent = openaiData.choices?.[0]?.message?.content

    if (!aiContent) {
      console.error('[analyze] No content in OpenAI response:', openaiData)
      return NextResponse.json(
        { error: 'Invalid response from OpenAI' },
        { status: 500 }
      )
    }

    // Parse JSON from OpenAI response
    let parsed: Omit<AnalyzeResponse, 'seoScore' | 'conversionScore' | 'hubspotScore' | 'benchmarkBand' | 'debugSignals'>
    try {
      // Remove any markdown code blocks if present
      const cleanedContent = aiContent.replace(/```json\n?/g, '').replace(/```\n?/g, '').trim()
      parsed = JSON.parse(cleanedContent)
      
      // Validate and clamp ctaInsights if present
      if (parsed.ctaInsights && Array.isArray(parsed.ctaInsights)) {
        parsed.ctaInsights = parsed.ctaInsights.map(insight => {
          const clampedRating = Math.max(0, Math.min(100, insight.rating || 0))
          return {
            ...insight,
            rating: clampedRating,
            strength: (clampedRating < 50 ? 'weak' : clampedRating < 75 ? 'ok' : 'strong') as 'weak' | 'ok' | 'strong'
          }
        })
      }
      
      // Derive topActions from topActionInsights if present
      if (parsed.topActionInsights && Array.isArray(parsed.topActionInsights) && parsed.topActionInsights.length > 0) {
        // Sort by priority to ensure correct order
        parsed.topActionInsights.sort((a, b) => a.priority - b.priority)
        // Derive topActions from topActionInsights
        parsed.topActions = parsed.topActionInsights.map(
          (a) => `Action: ${a.action} → Impact: ${a.impact}`
        )
      } else if (!parsed.topActions || !Array.isArray(parsed.topActions) || parsed.topActions.length === 0) {
        // If topActionInsights is missing AND topActions is missing/invalid, create a fallback
        console.warn('[analyze] Both topActionInsights and topActions are missing, creating fallback')
        parsed.topActions = ['Action: Review the analysis above → Impact: Address the key findings to improve page performance.']
      }
      // If topActionInsights is missing but topActions exists, keep topActions as-is
    } catch (error) {
      console.error('[analyze] Error parsing OpenAI JSON:', error)
      console.error('[analyze] Raw content:', aiContent)
      return NextResponse.json(
        { error: 'Failed to parse OpenAI response' },
        { status: 500 }
      )
    }

    // Validate required fields exist
    const missingFields: string[] = []
    if (!parsed.pageType) missingFields.push('pageType')
    if (!parsed.pageTypeExplanation) missingFields.push('pageTypeExplanation')
    if (!parsed.masterSummary) missingFields.push('masterSummary')
    if (!Array.isArray(parsed.whatIsWorking)) missingFields.push('whatIsWorking (not an array)')
    if (!Array.isArray(parsed.whatIsHoldingBack)) missingFields.push('whatIsHoldingBack (not an array)')
    if (!Array.isArray(parsed.topActions)) missingFields.push('topActions (not an array)')
    if (!parsed.seoFindings) missingFields.push('seoFindings')
    if (!parsed.conversionFindings) missingFields.push('conversionFindings')
    if (!parsed.hubspotFindings) missingFields.push('hubspotFindings')
    
    // Validate nested structures
    if (parsed.seoFindings && (!parsed.seoFindings.headlineBullets || !Array.isArray(parsed.seoFindings.headlineBullets))) {
      if (!parsed.seoFindings.headlineBullets) {
        parsed.seoFindings.headlineBullets = []
      } else if (!Array.isArray(parsed.seoFindings.headlineBullets)) {
        parsed.seoFindings.headlineBullets = []
      }
    }
    if (parsed.conversionFindings && (!parsed.conversionFindings.headlineBullets || !Array.isArray(parsed.conversionFindings.headlineBullets))) {
      if (!parsed.conversionFindings.headlineBullets) {
        parsed.conversionFindings.headlineBullets = []
      } else if (!Array.isArray(parsed.conversionFindings.headlineBullets)) {
        parsed.conversionFindings.headlineBullets = []
      }
    }
    if (parsed.hubspotFindings && (!parsed.hubspotFindings.headlineBullets || !Array.isArray(parsed.hubspotFindings.headlineBullets))) {
      if (!parsed.hubspotFindings.headlineBullets) {
        parsed.hubspotFindings.headlineBullets = []
      } else if (!Array.isArray(parsed.hubspotFindings.headlineBullets)) {
        parsed.hubspotFindings.headlineBullets = []
      }
    }
    
    // Ensure subRankers exist
    if (parsed.seoFindings && !parsed.seoFindings.subRankers) {
      parsed.seoFindings.subRankers = {}
    }
    if (parsed.conversionFindings && !parsed.conversionFindings.subRankers) {
      parsed.conversionFindings.subRankers = {}
    }
    if (parsed.hubspotFindings && !parsed.hubspotFindings.subRankers) {
      parsed.hubspotFindings.subRankers = {}
    }
    
    if (missingFields.length > 0) {
      console.error('[analyze] Invalid structure in parsed response. Missing fields:', missingFields)
      console.error('[analyze] Parsed response keys:', Object.keys(parsed))
      console.error('[analyze] Parsed response sample:', JSON.stringify(parsed, null, 2).slice(0, 1000))
      return NextResponse.json(
        { error: `Invalid response structure from OpenAI. Missing fields: ${missingFields.join(', ')}` },
        { status: 500 }
      )
    }

    // Override sub-rankers with deterministic scores
    if (parsed.seoFindings.subRankers) {
      parsed.seoFindings.subRankers.performance = {
        score: heuristicScores.performanceScore,
        description: parsed.seoFindings.subRankers.performance?.description || 
          `Performance score based on HTML size (${signals.htmlSizeBytes} bytes), script count (${signals.scriptTagCount}), and image count (${signals.imageTagCount}).`
      }
    }
    
    if (parsed.conversionFindings.subRankers) {
      parsed.conversionFindings.subRankers.mobileExperience = {
        score: heuristicScores.mobileScore,
        description: parsed.conversionFindings.subRankers.mobileExperience?.description || 
          `Mobile experience score based on viewport meta tag (${signals.hasViewportMeta ? 'present' : 'missing'}) and content length (${signals.wordCount} words).`
      }
    }

    // Build final response with deterministic scores
    // Only include the 4 fields allowed by DebugSignals type
    const finalResponse: AnalyzeResponse = {
      seoScore: heuristicScores.seoScore,
      conversionScore: heuristicScores.conversionScore,
      hubspotScore: heuristicScores.hubspotScore,
      benchmarkBand,
      debugSignals: {
        hasH1: signals.hasH1,
        hasForm: signals.hasForm,
        hasJsonLd: signals.hasJsonLd,
        hasHubSpotScript: signals.hasHubSpotScript,
      },
      ...parsed,
    }

    return NextResponse.json(finalResponse)
  } catch (error) {
    console.error('[analyze] Unexpected error:', error)
    return NextResponse.json(
      { error: 'Failed to analyze URL' },
      { status: 500 }
    )
  }
}
