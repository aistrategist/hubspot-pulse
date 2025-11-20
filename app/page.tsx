'use client'

import { useState, useEffect } from 'react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Loader2, ChevronDown, ChevronUp, CheckCircle2, AlertCircle, XCircle, ArrowRight, Layout, BarChart3, Target, Zap, Search, X, Bug } from 'lucide-react'
import { motion, AnimatePresence } from 'framer-motion'
import { AnalyzeResponse, SubRanker, PitchSummary, BenchmarkBand } from '@/lib/types'

const DEMO_ANALYSIS: AnalyzeResponse = {
  seoScore: 82,
  conversionScore: 45,
  hubspotScore: 30,
  pageType: 'Resource Library',
  pageTypeExplanation: 'Detected a grid of resource cards with filterable categories.',
  masterSummary: 'Excellent SEO foundation, but conversion paths are weak and HubSpot features are underutilized.',
  benchmarkBand: 'average',
  debugSignals: {
    hasH1: true,
    hasForm: true,
    hasJsonLd: true,
    hasHubSpotScript: true,
  },
  whatIsWorking: [
    'Fast load times and good Core Web Vitals',
    'Clear H1 and semantic heading structure',
    'Mobile-responsive grid layout',
  ],
  whatIsHoldingBack: [
    'No clear lead capture mechanism above the fold',
    'Generic "Contact Us" CTA instead of specific offers',
    'Missing HubSpot meeting scheduler',
  ],
  topActions: [
    'Add a sticky "Subscribe" bar or slide-in.',
    'Replace HubSpot Smart CTAs with specific offers.',
    'Implement schema markup for "CollectionPage".',
  ],
  seoFindings: {
    headlineBullets: [
      'Technical SEO is strong.',
      'Meta descriptions are well-optimized.',
      'Internal linking structure is logical.',
    ],
    subRankers: {
      onPageStructure: { score: 90, description: 'Excellent use of semantic HTML.' },
      internalLinking: { score: 85, description: 'Good cluster linking strategy.' },
      structuredData: { score: 60, description: 'Basic schema present, could be richer.' },
      performance: { score: 95, description: 'Fast LCP and CLS scores.' },
    },
  },
  conversionFindings: {
    headlineBullets: [
      'CTAs are low-contrast and generic.',
      'No urgency or social proof visible.',
      'User flow terminates without capture.',
    ],
    subRankers: {
      ctaPlacement: { score: 40, description: 'Buried at the bottom of the page.' },
      formFriction: { score: 50, description: 'Standard form, but not prominent.' },
      trustSignals: { score: 30, description: 'Missing testimonials or partner logos.' },
      mobileExperience: { score: 85, description: 'Good tap targets and readability.' },
    },
  },
  hubspotFindings: {
    headlineBullets: [
      'HubSpot script loaded but underused.',
      'No personalization detected.',
      'Missed opportunity for chatbots.',
    ],
    subRankers: {
      hubspotFormsUsage: { score: 20, description: 'Using non-HubSpot forms.' },
      hubspotCTAsUsage: { score: 10, description: 'Static buttons only.' },
      bookingFlow: { score: 0, description: 'No calendar link found.' },
      automationReadiness: { score: 80, description: 'Script is present and firing.' },
    },
  },
  ctaInsights: [
    {
      text: 'Contact Us',
      rating: 45,
      strength: 'weak',
      comment: 'Current state: Generic and non-specific. Why it matters: Does not communicate value or urgency, leading to lower click-through rates. What could be improved: Make it benefit-focused and action-oriented.',
      suggestion: 'Get Your Free Consultation'
    },
    {
      text: 'Schedule a Demo',
      rating: 65,
      strength: 'ok',
      comment: 'Current state: Clear action but lacks urgency or benefit. Why it matters: Generic CTAs compete poorly with more specific offers. What could be improved: Add time sensitivity or specific value proposition.',
      suggestion: 'Schedule Your Demo in Minutes'
    },
    {
      text: 'Download Now',
      rating: 70,
      strength: 'ok',
      comment: 'Current state: Action-oriented but missing context about what is being downloaded. Why it matters: Users want to know what they are getting before committing. What could be improved: Specify the resource or benefit.',
      suggestion: 'Download the Free Guide'
    },
  ],
  headingInsights: [
    {
      level: 'h1',
      text: 'Resource Library',
      rating: 75,
      role: 'primary',
      comment: 'Current state: Clear and descriptive but generic. Why it matters: The H1 establishes the page topic but doesn\'t target specific user intent or location. What could be improved: Add specificity like "HubSpot Resource Library" or include a value proposition.',
      suggestion: 'HubSpot Resource Library: Guides, Templates & Best Practices'
    },
    {
      level: 'h2',
      text: 'Browse by Category',
      rating: 60,
      role: 'supporting',
      comment: 'Current state: Functional but lacks engagement. Why it matters: Supporting headings should guide users and support SEO. What could be improved: Make it more action-oriented or benefit-focused.',
      suggestion: 'Find Resources by Topic'
    },
    {
      level: 'h2',
      text: 'Featured Resources',
      rating: 70,
      role: 'supporting',
      comment: 'Current state: Clear section identifier. Why it matters: Helps users navigate but could be more specific. What could be improved: Add context like "Most Popular" or "Start Here".',
      suggestion: 'Start Here: Most Popular Resources'
    },
  ],
  contentGapInsights: [
    {
      topic: 'HubSpot Implementation Checklist',
      importance: 'high',
      reason: 'A practical checklist would help users take action after reading resources, increasing engagement and conversion potential.',
      recommendedPlacement: 'New H2 section after Featured Resources'
    },
    {
      topic: 'Common HubSpot Setup Mistakes to Avoid',
      importance: 'high',
      reason: 'Addressing mistakes proactively builds trust and helps users avoid pitfalls, making this resource library more valuable.',
      recommendedPlacement: 'FAQ block at bottom of page'
    },
    {
      topic: 'HubSpot ROI Calculator',
      importance: 'medium',
      reason: 'Interactive tools increase time on page and provide value, but may require more development effort.',
      recommendedPlacement: 'Sidebar module or dedicated section'
    },
    {
      topic: 'Industry-Specific HubSpot Use Cases',
      importance: 'medium',
      reason: 'Would help users see how HubSpot applies to their specific industry, improving relevance and engagement.',
      recommendedPlacement: 'New H2 section with industry filter'
    },
  ],
  topActionInsights: [
    {
      id: 'add-hubspot-forms',
      area: 'hubspot',
      priority: 1,
      action: 'Replace generic forms with HubSpot forms on key lead-gen pages',
      impact: 'Enables lead capture, lifecycle tracking, and automated nurturing workflows.'
    },
    {
      id: 'improve-cta-specificity',
      area: 'conversion',
      priority: 2,
      action: 'Replace generic "Contact Us" CTAs with benefit-focused, specific offers',
      impact: 'Increases click-through rates by 30-50% and improves lead quality.'
    },
    {
      id: 'add-structured-data',
      area: 'seo',
      priority: 3,
      action: 'Implement CollectionPage schema markup for the resource library',
      impact: 'Improves search visibility and enables rich snippets in search results.'
    },
    {
      id: 'optimize-page-speed',
      area: 'performance',
      priority: 4,
      action: 'Lazy load images and defer non-critical scripts',
      impact: 'Reduces load time by 2-3 seconds, improving Core Web Vitals and user experience.'
    },
  ],
  hubspotSurgeryInsights: [
    {
      feature: 'forms',
      label: 'Lead Capture Forms',
      currentState: 'There is one generic contact form and no HubSpot forms detected on this page.',
      recommendation: 'Replace the existing contact form with a HubSpot form and sync it to a "MQL – Contact Request" list.',
      priority: 1,
      severity: 'warning'
    },
    {
      feature: 'tracking',
      label: 'HubSpot Tracking Script',
      currentState: 'HubSpot script is loaded but no forms or CTAs are using HubSpot features.',
      recommendation: 'Enable HubSpot tracking on form submissions and set up basic lifecycle workflows.',
      priority: 2,
      severity: 'missed-opportunity'
    },
    {
      feature: 'meetings',
      label: 'Meeting Scheduling',
      currentState: 'No meeting scheduler links detected (no HubSpot Meetings, Calendly, or similar).',
      recommendation: 'Add a HubSpot Meetings link to key conversion pages to enable direct booking.',
      priority: 3,
      severity: 'missed-opportunity'
    },
    {
      feature: 'chat',
      label: 'Live Chat & Engagement',
      currentState: 'No chat widget detected on this page.',
      recommendation: 'Consider adding HubSpot Chat or Conversations to capture leads in real-time.',
      priority: 4,
      severity: 'nice-to-have'
    },
  ],
}

export default function HubPulsePage() {
  const [url, setUrl] = useState('')
  const [loading, setLoading] = useState(false)
  const [results, setResults] = useState<AnalyzeResponse | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [urlHint, setUrlHint] = useState<string | null>(null)
  const [showDebug, setShowDebug] = useState(false)
  const [inputError, setInputError] = useState<string | null>(null)
  const [completedActions, setCompletedActions] = useState<Set<string>>(new Set())
  const [scenarioCompletion, setScenarioCompletion] = useState<0 | 50 | 100>(0)
  const [mode, setMode] = useState<'single' | 'cluster'>('single')
  const [clusterUrls, setClusterUrls] = useState('')
  const [clusterResults, setClusterResults] = useState<Array<{ url: string; result: AnalyzeResponse | null; error?: string; loading: boolean }>>([])
  const [pitchSummary, setPitchSummary] = useState<PitchSummary | null>(null)
  const [pitchLoading, setPitchLoading] = useState(false)
  
  const [expandedSections, setExpandedSections] = useState({
    seo: false,
    conversion: false,
    hubspot: false,
  })

  const handleAnalyze = async () => {
    setError(null)
    setInputError(null)
    setUrlHint(null)
    setResults(null)

    if (!url.trim()) {
      setInputError('Please enter a URL to analyze.')
      return
    }

    let finalUrl = url.trim()
    if (!/^https?:\/\//i.test(finalUrl)) {
      finalUrl = `https://${finalUrl}`
      setUrlHint('We assumed https:// for this URL.')
    }

    setLoading(true)
    try {
      const response = await fetch('/api/analyze', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ url: finalUrl }),
      })
      
      if (!response.ok) {
        // Try to extract error message from response
        let errorMessage = 'Analysis failed'
        try {
          const errorData = await response.json()
          if (errorData.error) {
            errorMessage = errorData.error
          }
        } catch {
          // If response is not JSON, use status text
          errorMessage = `Analysis failed: ${response.status} ${response.statusText}`
        }
        throw new Error(errorMessage)
      }

      const data: AnalyzeResponse = await response.json()
      setResults(data)
    } catch (error) {
      console.error('[v0] Error analyzing URL:', error)
      const errorMessage = error instanceof Error 
        ? error.message 
        : 'We could not analyze this page. It may be blocking bots or there was a temporary issue. Try another URL or reload.'
      setError(errorMessage)
    } finally {
      setLoading(false)
    }
  }

  const handleDemo = () => {
    setError(null)
    setInputError(null)
    setUrlHint(null)
    setLoading(false)
    setUrl('https://demo.hubspot.com/resources')
    setResults(DEMO_ANALYSIS)
    setPitchSummary(null)
  }

  const handleClusterAnalyze = async () => {
    setError(null)
    setInputError(null)
    setUrlHint(null)

    const urls = clusterUrls
      .split('\n')
      .map(u => u.trim())
      .filter(u => u.length > 0)
      .slice(0, 5)

    if (urls.length < 3) {
      setInputError('Please enter at least 3 URLs (one per line).')
      return
    }

    // Normalize URLs
    const normalizedUrls = urls.map(u => {
      if (!/^https?:\/\//i.test(u)) {
        return `https://${u}`
      }
      return u
    })

    // Initialize results array
    const initialResults = normalizedUrls.map(url => ({
      url,
      result: null as AnalyzeResponse | null,
      error: undefined as string | undefined,
      loading: true,
    }))
    setClusterResults(initialResults)

    // Analyze each URL sequentially
    for (let i = 0; i < normalizedUrls.length; i++) {
      try {
        const response = await fetch('/api/analyze', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ url: normalizedUrls[i] }),
        })

        if (!response.ok) {
          const errorData = await response.json().catch(() => ({ error: 'Analysis failed' }))
          setClusterResults(prev => {
            const updated = [...prev]
            updated[i] = { ...updated[i], error: errorData.error || 'Analysis failed', loading: false }
            return updated
          })
          continue
        }

        const data: AnalyzeResponse = await response.json()
        setClusterResults(prev => {
          const updated = [...prev]
          updated[i] = { ...updated[i], result: data, loading: false }
          return updated
        })
      } catch (error) {
        setClusterResults(prev => {
          const updated = [...prev]
          updated[i] = { ...updated[i], error: 'Failed to analyze', loading: false }
          return updated
        })
      }
    }
  }

  const handleGeneratePitch = async () => {
    if (!results) return

    setPitchLoading(true)
    setPitchSummary(null)

    try {
      const response = await fetch('/api/pitch', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          url: url || 'demo-url',
          analysis: results,
        }),
      })

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({ error: 'Failed to generate pitch' }))
        setError(errorData.error || 'Failed to generate pitch')
        return
      }

      const data = await response.json()
      setPitchSummary(data.pitch)
    } catch (error) {
      console.error('[pitch] Error:', error)
      setError('Failed to generate pitch summary')
    } finally {
      setPitchLoading(false)
    }
  }

  const inferPageRole = (url: string, pageType: string): string => {
    const lowerUrl = url.toLowerCase()
    const lowerType = pageType.toLowerCase()

    if (lowerUrl.includes('/blog') || lowerUrl.includes('/post') || lowerType.includes('blog')) {
      return 'Blog / Content'
    }
    if (lowerUrl.includes('/service') || lowerUrl.includes('/solution') || lowerType.includes('service')) {
      return 'Service Page'
    }
    if (lowerUrl.includes('/pricing') || lowerType.includes('pricing')) {
      return 'Pricing'
    }
    if (lowerUrl.match(/^https?:\/\/[^\/]+\/?$/) || lowerUrl.match(/^https?:\/\/[^\/]+\/home\/?$/)) {
      return 'Home / Hub'
    }
    return 'Other'
  }

  const calculateMasterScore = (seo: number, conversion: number, hubspot: number): number => {
    return Math.round(seo * 0.4 + conversion * 0.35 + hubspot * 0.25)
  }

  // Scenario calculation helper
  const calculateProjectedScores = (analysis: AnalyzeResponse, completion: 0 | 50 | 100) => {
    if (!analysis.topActionInsights || analysis.topActionInsights.length === 0 || completion === 0) {
      return {
        seoScore: analysis.seoScore,
        conversionScore: analysis.conversionScore,
        hubspotScore: analysis.hubspotScore,
        masterScore: calculateMasterScore(analysis.seoScore, analysis.conversionScore, analysis.hubspotScore),
        benchmarkBand: analysis.benchmarkBand,
      }
    }

    let seoGain = 0
    let conversionGain = 0
    let hubspotGain = 0

    // Calculate max possible gains from P1-P3 actions
    for (const action of analysis.topActionInsights) {
      if (action.priority <= 3) {
        if (action.area === 'seo') {
          seoGain += 7.5 // Average of 5-10
        } else if (action.area === 'conversion') {
          conversionGain += 7.5 // Average of 5-10
        } else if (action.area === 'hubspot') {
          hubspotGain += 15 // Average of 10-20
        }
      }
    }

    // Apply completion percentage
    const multiplier = completion === 50 ? 0.5 : 1.0
    seoGain *= multiplier
    conversionGain *= multiplier
    hubspotGain *= multiplier

    // Calculate projected scores (clamped to 0-100)
    const projectedSeo = Math.min(100, Math.max(0, analysis.seoScore + seoGain))
    const projectedConversion = Math.min(100, Math.max(0, analysis.conversionScore + conversionGain))
    const projectedHubspot = Math.min(100, Math.max(0, analysis.hubspotScore + hubspotGain))
    const projectedMaster = calculateMasterScore(projectedSeo, projectedConversion, projectedHubspot)
    
    // Calculate projected band
    let projectedBand: BenchmarkBand = 'below_average'
    if (projectedMaster >= 75) projectedBand = 'above_average'
    else if (projectedMaster >= 50) projectedBand = 'average'

    return {
      seoScore: Math.round(projectedSeo),
      conversionScore: Math.round(projectedConversion),
      hubspotScore: Math.round(projectedHubspot),
      masterScore: projectedMaster,
      benchmarkBand: projectedBand,
    }
  }

  const getScoreColor = (score: number) => {
    if (score >= 75) return { text: 'text-emerald-600', bg: 'bg-emerald-100', border: 'border-emerald-200', fill: '#059669' }
    if (score >= 50) return { text: 'text-amber-600', bg: 'bg-amber-100', border: 'border-amber-200', fill: '#D97706' }
    return { text: 'text-rose-600', bg: 'bg-rose-100', border: 'border-rose-200', fill: '#E11D48' }
  }

  const getMasterTier = (score: number) => {
    if (score >= 75) return 'High-Performing'
    if (score >= 50) return 'Emerging'
    return 'At Risk'
  }

  const getBenchmarkText = (band: string) => {
    switch (band) {
      case 'above_average': return 'This puts you ahead of most HubSpot hubs we see.'
      case 'average': return 'This puts you in the middle of the pack for HubSpot hubs.'
      default: return 'This puts you behind most HubSpot hub pages we see.'
    }
  }

  const scrollToAbout = () => {
    document.getElementById('about-section')?.scrollIntoView({ behavior: 'smooth' })
  }

  const SubRankerRow = ({ label, data }: { label: string; data: SubRanker }) => {
    const colors = getScoreColor(data.score)
    return (
      <div className="grid grid-cols-1 sm:grid-cols-12 gap-4 items-center py-3 border-b last:border-0 border-gray-100">
        <div className="sm:col-span-4 font-medium text-[#33475B]">{label}</div>
        <div className="sm:col-span-3 flex items-center gap-3">
          <div className="flex-1 h-2 bg-gray-100 rounded-full overflow-hidden">
            <motion.div 
              initial={{ width: 0 }}
              animate={{ width: `${data.score}%` }}
              transition={{ duration: 1, ease: "easeOut" }}
              className="h-full rounded-full"
              style={{ backgroundColor: colors.fill }}
            />
          </div>
          <span className={`text-sm font-bold ${colors.text} w-8 text-right`}>{data.score}</span>
        </div>
        <div className="sm:col-span-5 text-sm text-gray-500">{data.description}</div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-[#F5F8FA] font-sans">
      {/* Header */}
      <header className="bg-white border-b border-gray-200 sticky top-0 z-50">
        <div className="mx-auto max-w-6xl px-6 py-4 flex items-center justify-between">
          <div className="flex items-center gap-2 cursor-pointer" onClick={() => { setResults(null); setUrl(''); }}>
            <div className="w-8 h-8 bg-[#FF7A59] rounded-full flex items-center justify-center">
              <BarChart3 className="text-white w-5 h-5" />
            </div>
            <h1 className="text-xl font-bold text-[#33475B]">HubPulse</h1>
          </div>
          <Button variant="ghost" onClick={scrollToAbout} className="text-[#33475B] hover:text-[#FF7A59] hover:bg-orange-50">
            About this tool
          </Button>
        </div>
      </header>

      <main className="mx-auto max-w-5xl px-6 py-12">
        {/* Hero Section */}
        <div className="text-center mb-12 max-w-3xl mx-auto">
          <h2 className="text-4xl md:text-5xl font-bold text-[#33475B] mb-6 tracking-tight">
            Is your HubSpot hub page <span className="text-[#FF7A59]">actually working?</span>
          </h2>
          <p className="text-lg text-gray-600 mb-8 leading-relaxed">
            Get a free, instant diagnostic of your hub page's SEO, conversion power, and HubSpot implementation.
          </p>

          <div className="max-w-xl mx-auto mb-4">
            {/* Mode Switcher */}
            <div className="flex gap-2 border-b border-gray-200 mb-4">
              <button
                onClick={() => {
                  setMode('single')
                  setClusterResults([])
                  setClusterUrls('')
                }}
                className={`px-4 py-2 text-sm font-medium transition-colors border-b-2 ${
                  mode === 'single'
                    ? 'border-[#FF7A59] text-[#FF7A59]'
                    : 'border-transparent text-gray-500 hover:text-gray-700'
                }`}
              >
                Single URL
              </button>
              <button
                onClick={() => {
                  setMode('cluster')
                  setResults(null)
                  setUrl('')
                }}
                className={`px-4 py-2 text-sm font-medium transition-colors border-b-2 ${
                  mode === 'cluster'
                    ? 'border-[#FF7A59] text-[#FF7A59]'
                    : 'border-transparent text-gray-500 hover:text-gray-700'
                }`}
              >
                Cluster Mode
              </button>
            </div>

            {mode === 'single' ? (
              <div className="flex flex-col sm:flex-row gap-3 relative">
                <div className="flex-1 relative">
                  <Input
                    type="url"
                    placeholder="https://www.yourdomain.com/resources"
                    value={url}
                    onChange={(e) => {
                      setUrl(e.target.value)
                      if (inputError) setInputError(null)
                    }}
                    className={`h-12 text-base shadow-sm focus:ring-[#FF7A59] ${inputError ? 'border-red-500 focus:border-red-500' : 'border-gray-300 focus:border-[#FF7A59]'}`}
                    disabled={loading}
                    onKeyDown={(e) => e.key === 'Enter' && handleAnalyze()}
                  />
                  {inputError && (
                    <p className="absolute -bottom-6 left-0 text-xs text-red-500 font-medium">{inputError}</p>
                  )}
                  {urlHint && !inputError && (
                    <p className="absolute -bottom-6 left-0 text-xs text-amber-600 font-medium flex items-center gap-1">
                      <AlertCircle className="w-3 h-3" /> {urlHint}
                    </p>
                  )}
                </div>
                <Button
                  onClick={handleAnalyze}
                  disabled={loading || (!url && !results)}
                  className="h-12 px-8 bg-[#FF7A59] hover:bg-[#ff8f73] text-white font-semibold shadow-sm transition-all disabled:opacity-70"
                >
                  {loading ? (
                    <>
                      <Loader2 className="mr-2 h-5 w-5 animate-spin" />
                      Analyzing...
                    </>
                  ) : (
                    'Audit My Page'
                  )}
                </Button>
              </div>
            ) : (
              <div className="space-y-3">
                <div className="relative">
                  <textarea
                    placeholder="https://example.com/page1&#10;https://example.com/page2&#10;https://example.com/page3"
                    value={clusterUrls}
                    onChange={(e) => {
                      setClusterUrls(e.target.value)
                      if (inputError) setInputError(null)
                    }}
                    className={`w-full h-32 px-3 py-2 border rounded-md text-base resize-none focus:outline-none focus:ring-2 focus:ring-[#FF7A59] ${
                      inputError ? 'border-red-500' : 'border-gray-300'
                    }`}
                    disabled={clusterResults.some(r => r.loading)}
                  />
                  {inputError && (
                    <p className="absolute -bottom-6 left-0 text-xs text-red-500 font-medium">{inputError}</p>
                  )}
                </div>
                <p className="text-xs text-gray-500">Paste 3-5 URLs (one per line).</p>
                <Button
                  onClick={handleClusterAnalyze}
                  disabled={clusterResults.some(r => r.loading) || clusterUrls.trim().split('\n').filter(u => u.trim()).length < 3}
                  className="w-full h-12 px-8 bg-[#FF7A59] hover:bg-[#ff8f73] text-white font-semibold shadow-sm transition-all disabled:opacity-70"
                >
                  {clusterResults.some(r => r.loading) ? (
                    <>
                      <Loader2 className="mr-2 h-5 w-5 animate-spin" />
                      Analyzing...
                    </>
                  ) : (
                    'Analyze Cluster'
                  )}
                </Button>
              </div>
            )}
            
            <div className="mt-8 flex justify-center">
              <button 
                onClick={handleDemo}
                className="text-sm text-gray-400 hover:text-[#FF7A59] flex items-center gap-1.5 transition-colors underline decoration-dotted underline-offset-4"
              >
                <Search className="w-3.5 h-3.5" />
                Just show me an example report
              </button>
            </div>
          </div>
          
          <p className="text-xs text-gray-400 uppercase tracking-wider font-medium mt-8">
            No login required • 100% Free Diagnostic
          </p>
        </div>

        <AnimatePresence>
          {error && (
            <motion.div 
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              className="max-w-3xl mx-auto mb-8"
            >
              <div className="bg-red-50 border border-red-200 rounded-lg p-4 flex items-start gap-3 text-red-800 relative">
                <XCircle className="w-5 h-5 flex-shrink-0 mt-0.5" />
                <div className="flex-1">
                  <h4 className="font-semibold text-sm">Analysis Failed</h4>
                  <p className="text-sm mt-1 opacity-90">{error}</p>
                </div>
                <button onClick={() => setError(null)} className="text-red-400 hover:text-red-600">
                  <X className="w-5 h-5" />
                </button>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Loading State */}
        {loading && (
          <div className="max-w-3xl mx-auto space-y-6 relative">
            <div className="absolute inset-0 bg-white/50 backdrop-blur-[1px] z-10 rounded-xl" />
            <div className="text-center mb-8 relative z-20">
              <div className="inline-flex items-center justify-center p-3 bg-white rounded-full shadow-lg mb-4">
                <Loader2 className="w-8 h-8 text-[#FF7A59] animate-spin" />
              </div>
              <p className="text-lg text-[#33475B] font-medium animate-pulse">Analyzing page structure and signals...</p>
            </div>
            {[1, 2, 3].map((i) => (
              <div key={i} className="bg-white rounded-xl p-6 shadow-sm border border-gray-100 opacity-50">
                <div className="h-6 bg-gray-100 rounded w-1/3 mb-4"></div>
                <div className="h-4 bg-gray-100 rounded w-3/4 mb-2"></div>
                <div className="h-4 bg-gray-100 rounded w-1/2"></div>
              </div>
            ))}
          </div>
        )}

        {/* Cluster Results Display */}
        {mode === 'cluster' && clusterResults.length > 0 && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="space-y-6"
          >
            <h2 className="text-2xl font-bold text-[#33475B]">Cluster Analysis Results</h2>
            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
              {clusterResults.map((item, i) => (
                <Card key={i} className="bg-white shadow-sm border border-gray-200">
                  <CardContent className="p-4">
                    {item.loading ? (
                      <div className="space-y-3">
                        <div className="h-4 bg-gray-200 rounded animate-pulse" />
                        <div className="h-4 bg-gray-200 rounded animate-pulse w-3/4" />
                        <div className="h-4 bg-gray-200 rounded animate-pulse w-1/2" />
                      </div>
                    ) : item.error ? (
                      <div className="text-red-600 text-sm">
                        <XCircle className="w-5 h-5 mb-2" />
                        <p className="font-medium">Failed to analyze</p>
                        <p className="text-xs mt-1">{item.error}</p>
                      </div>
                    ) : item.result ? (
                      <div className="space-y-3">
                        <div>
                          <a
                            href={item.url}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="text-sm font-semibold text-[#33475B] hover:text-[#FF7A59] break-all"
                          >
                            {item.url}
                          </a>
                          <Badge className="ml-2 text-xs bg-teal-100 text-teal-700">
                            {inferPageRole(item.url, item.result.pageType)}
                          </Badge>
                        </div>
                        <div className="flex gap-2 flex-wrap">
                          <Badge className={`text-xs ${getScoreColor(item.result.seoScore).bg} ${getScoreColor(item.result.seoScore).text}`}>
                            SEO: {item.result.seoScore}
                          </Badge>
                          <Badge className={`text-xs ${getScoreColor(item.result.conversionScore).bg} ${getScoreColor(item.result.conversionScore).text}`}>
                            Conv: {item.result.conversionScore}
                          </Badge>
                          <Badge className={`text-xs ${getScoreColor(item.result.hubspotScore).bg} ${getScoreColor(item.result.hubspotScore).text}`}>
                            HS: {item.result.hubspotScore}
                          </Badge>
                        </div>
                        <div className="text-xs text-gray-600">
                          <Badge className="bg-gray-100 text-gray-700">
                            {getBenchmarkText(item.result.benchmarkBand)}
                          </Badge>
                        </div>
                        {item.result.topActionInsights && item.result.topActionInsights.length > 0 && (
                          <div className="pt-2 border-t border-gray-200">
                            <p className="text-xs font-medium text-gray-700 mb-1">Top Actions:</p>
                            {item.result.topActionInsights.slice(0, 2).map((action, ai) => (
                              <div key={ai} className="text-xs text-gray-600 mb-1">
                                <span className="font-semibold">P{action.priority}:</span> {action.action}
                              </div>
                            ))}
                          </div>
                        )}
                      </div>
                    ) : null}
                  </CardContent>
                </Card>
              ))}
            </div>
          </motion.div>
        )}

        {results && !loading && mode === 'single' && (
          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
            className="space-y-8"
          >
            
            {/* Detected Page Type Banner */}
            <div className="bg-white rounded-lg border border-gray-200 shadow-sm p-4 flex items-start sm:items-center gap-4">
              <div className="bg-blue-50 p-2 rounded-md">
                <Layout className="w-5 h-5 text-blue-600" />
              </div>
              <div>
                <div className="font-semibold text-[#33475B] text-sm uppercase tracking-wide">Detected Page Type</div>
                <div className="flex flex-col sm:flex-row sm:items-center gap-2">
                  <span className="font-bold text-lg text-[#33475B]">{results.pageType}</span>
                  <span className="hidden sm:inline text-gray-300">|</span>
                  <span className="text-gray-600 text-sm">{results.pageTypeExplanation}</span>
                </div>
              </div>
            </div>

            {/* Master Score Section */}
            <Card className={`bg-white shadow-md border-0 overflow-hidden relative ${scenarioCompletion > 0 ? 'ring-2 ring-[#FF7A59] ring-opacity-50' : ''}`}>
              <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-[#FF7A59] via-[#33475B] to-[#FF7A59]" />
              <CardContent className="p-8">
                {/* Scenario Slider */}
                {results.topActionInsights && results.topActionInsights.length > 0 && (
                  <div className="mb-6 pb-6 border-b border-gray-200">
                    <div className="flex items-center justify-between mb-3">
                      <label className="text-sm font-medium text-gray-700">
                        Scenario: Completed top actions P1–P3
                      </label>
                      <div className="flex gap-2">
                        <button
                          onClick={() => setScenarioCompletion(0)}
                          className={`px-3 py-1 text-xs font-medium rounded transition-colors ${
                            scenarioCompletion === 0
                              ? 'bg-[#FF7A59] text-white'
                              : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                          }`}
                        >
                          Current
                        </button>
                        <button
                          onClick={() => setScenarioCompletion(50)}
                          className={`px-3 py-1 text-xs font-medium rounded transition-colors ${
                            scenarioCompletion === 50
                              ? 'bg-[#FF7A59] text-white'
                              : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                          }`}
                        >
                          50%
                        </button>
                        <button
                          onClick={() => setScenarioCompletion(100)}
                          className={`px-3 py-1 text-xs font-medium rounded transition-colors ${
                            scenarioCompletion === 100
                              ? 'bg-[#FF7A59] text-white'
                              : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                          }`}
                        >
                          100%
                        </button>
                      </div>
                    </div>
                    <div className="flex items-center gap-4">
                      <input
                        type="range"
                        min="0"
                        max="100"
                        step="50"
                        value={scenarioCompletion}
                        onChange={(e) => setScenarioCompletion(Number(e.target.value) as 0 | 50 | 100)}
                        className="flex-1 h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer accent-[#FF7A59]"
                      />
                    </div>
                  </div>
                )}

                {(() => {
                  const currentMasterScore = calculateMasterScore(results.seoScore, results.conversionScore, results.hubspotScore)
                  const projected = scenarioCompletion > 0 ? calculateProjectedScores(results, scenarioCompletion) : null
                  
                  return (
                    <div className="flex flex-col md:flex-row items-center gap-10">
                      {/* Circular Gauge */}
                      <div className={`relative w-48 h-48 flex-shrink-0 ${scenarioCompletion > 0 ? 'animate-pulse' : ''}`}>
                        <svg className="w-full h-full transform -rotate-90" viewBox="0 0 100 100">
                          <circle cx="50" cy="50" r="45" fill="none" stroke="#F1F5F9" strokeWidth="8" />
                          {/* Current score arc */}
                          <motion.circle
                            cx="50"
                            cy="50"
                            r="45"
                            fill="none"
                            stroke={getScoreColor(currentMasterScore).fill}
                            strokeWidth="8"
                            strokeLinecap="round"
                            strokeOpacity={scenarioCompletion > 0 ? 0.5 : 1}
                            initial={{ strokeDasharray: "0 283" }}
                            animate={{ strokeDasharray: `${currentMasterScore * 2.83} 283` }}
                            transition={{ duration: 1.5, ease: "easeOut" }}
                          />
                          {/* Projected score arc */}
                          {projected && (
                            <motion.circle
                              cx="50"
                              cy="50"
                              r="45"
                              fill="none"
                              stroke={getScoreColor(projected.masterScore).fill}
                              strokeWidth="6"
                              strokeLinecap="round"
                              strokeDasharray={`${projected.masterScore * 2.83} 283`}
                              initial={{ opacity: 0 }}
                              animate={{ opacity: 1 }}
                              transition={{ duration: 0.5 }}
                              style={{ strokeDashoffset: -2 }}
                            />
                          )}
                        </svg>
                        <div className="absolute inset-0 flex flex-col items-center justify-center">
                          {projected ? (
                            <>
                              <motion.span 
                                initial={{ opacity: 0, scale: 0.5 }}
                                animate={{ opacity: 1, scale: 1 }}
                                className="text-4xl font-bold text-[#33475B]"
                              >
                                {projected.masterScore}
                              </motion.span>
                              <span className="text-xs text-gray-400 font-medium uppercase tracking-wider">Projected Score</span>
                              <div className="mt-2 text-xs text-gray-500">
                                Current: {currentMasterScore}
                              </div>
                            </>
                          ) : (
                            <>
                              <motion.span 
                                initial={{ opacity: 0, scale: 0.5 }}
                                animate={{ opacity: 1, scale: 1 }}
                                transition={{ delay: 0.5, duration: 0.5 }}
                                className="text-4xl font-bold text-[#33475B]"
                              >
                                {currentMasterScore}
                              </motion.span>
                              <span className="text-xs text-gray-400 font-medium uppercase tracking-wider">Master Score</span>
                            </>
                          )}
                        </div>
                      </div>

                      {/* Score Context */}
                      <div className="flex-1 text-center md:text-left space-y-4">
                        <div>
                          {projected ? (
                            <>
                              <h3 className="text-2xl font-bold text-[#33475B]">
                                {getMasterTier(projected.masterScore)}
                              </h3>
                              <p className="text-gray-600 mt-1">
                                <span className="font-medium">Current: </span>
                                {getMasterTier(currentMasterScore)} ({currentMasterScore})
                              </p>
                              <p className="text-gray-600 mt-1">
                                <span className="font-medium">Projected: </span>
                                {getMasterTier(projected.masterScore)} ({projected.masterScore}) if P1–P3 are completed
                              </p>
                              <p className="text-sm text-gray-400 mt-2 italic">
                                {getBenchmarkText(projected.benchmarkBand)}
                              </p>
                              <p className="text-xs text-gray-500 mt-3 italic">
                                This projection is based on the impact of your top prioritized actions (P1–P3). It's directional, not a guarantee.
                              </p>
                            </>
                          ) : (
                            <>
                              <h3 className="text-2xl font-bold text-[#33475B]">
                                {getMasterTier(currentMasterScore)}
                              </h3>
                              <p className="text-gray-600 mt-1">{results.masterSummary}</p>
                              <p className="text-sm text-gray-400 mt-2 italic">
                                {getBenchmarkText(results.benchmarkBand)}
                              </p>
                            </>
                          )}
                        </div>

                        {/* Sub-score Chips */}
                        <div className="flex flex-wrap gap-3 justify-center md:justify-start pt-2">
                          <motion.div whileHover={{ scale: 1.05 }} onClick={() => setExpandedSections(p => ({...p, seo: true}))} className="cursor-pointer">
                            <Badge variant="secondary" className={`px-3 py-1.5 ${getScoreColor(projected?.seoScore ?? results.seoScore).bg} ${getScoreColor(projected?.seoScore ?? results.seoScore).text} border ${getScoreColor(projected?.seoScore ?? results.seoScore).border}`}>
                              <Target className="w-3 h-3 mr-2" />
                              SEO: {projected?.seoScore ?? results.seoScore}/100
                            </Badge>
                          </motion.div>
                          <motion.div whileHover={{ scale: 1.05 }} onClick={() => setExpandedSections(p => ({...p, conversion: true}))} className="cursor-pointer">
                            <Badge variant="secondary" className={`px-3 py-1.5 ${getScoreColor(projected?.conversionScore ?? results.conversionScore).bg} ${getScoreColor(projected?.conversionScore ?? results.conversionScore).text} border ${getScoreColor(projected?.conversionScore ?? results.conversionScore).border}`}>
                              <Zap className="w-3 h-3 mr-2" />
                              Conversion: {projected?.conversionScore ?? results.conversionScore}/100
                            </Badge>
                          </motion.div>
                          <motion.div whileHover={{ scale: 1.05 }} onClick={() => setExpandedSections(p => ({...p, hubspot: true}))} className="cursor-pointer">
                            <Badge variant="secondary" className={`px-3 py-1.5 ${getScoreColor(projected?.hubspotScore ?? results.hubspotScore).bg} ${getScoreColor(projected?.hubspotScore ?? results.hubspotScore).text} border ${getScoreColor(projected?.hubspotScore ?? results.hubspotScore).border}`}>
                              <Layout className="w-3 h-3 mr-2" />
                              HubSpot: {projected?.hubspotScore ?? results.hubspotScore}/100
                            </Badge>
                          </motion.div>
                        </div>
                      </div>
                    </div>
                  )
                })()}
              </CardContent>
            </Card>

              {/* Pitch Mode Button */}
              <div className="flex justify-center mt-6">
                <Button
                  onClick={handleGeneratePitch}
                  disabled={pitchLoading || !results}
                  className="h-12 px-8 bg-[#33475B] hover:bg-[#4a5f7a] text-white font-semibold shadow-sm transition-all disabled:opacity-70"
                >
                  {pitchLoading ? (
                    <>
                      <Loader2 className="mr-2 h-5 w-5 animate-spin" />
                      Generating...
                    </>
                  ) : (
                    <>
                      <Target className="mr-2 h-5 w-5" />
                      Generate Client Summary
                    </>
                  )}
                </Button>
              </div>

              {/* Pitch Summary Display */}
              {pitchSummary && (
                <motion.div
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="mt-8"
                >
                  <Card className="bg-gradient-to-br from-[#33475B] to-[#1e2a3a] text-white border-0 shadow-lg">
                    <CardHeader>
                      <CardTitle className="text-xl flex items-center justify-between">
                        <span>Client-Facing Summary</span>
                        <div className="flex gap-2">
                          <Button
                            onClick={() => {
                              navigator.clipboard.writeText(pitchSummary.subject)
                            }}
                            variant="outline"
                            size="sm"
                            className="text-white border-white/30 hover:bg-white/10"
                          >
                            Copy Subject
                          </Button>
                          <Button
                            onClick={() => {
                              const fullText = `Subject: ${pitchSummary.subject}\n\n${pitchSummary.intro}\n\n${pitchSummary.findings}\n\n${pitchSummary.recommendation}`
                              navigator.clipboard.writeText(fullText)
                            }}
                            variant="outline"
                            size="sm"
                            className="text-white border-white/30 hover:bg-white/10"
                          >
                            Copy All
                          </Button>
                        </div>
                      </CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-6">
                      <div>
                        <label className="text-sm font-medium text-white/80 mb-2 block">Subject Line</label>
                        <div className="bg-white/10 rounded-lg p-3 text-white font-medium">
                          {pitchSummary.subject}
                        </div>
                      </div>
                      <div>
                        <h4 className="text-sm font-medium text-white/80 mb-2">Introduction</h4>
                        <p className="text-white/90 leading-relaxed">{pitchSummary.intro}</p>
                      </div>
                      <div>
                        <h4 className="text-sm font-medium text-white/80 mb-2">Key Findings</h4>
                        <p className="text-white/90 leading-relaxed">{pitchSummary.findings}</p>
                      </div>
                      <div>
                        <h4 className="text-sm font-medium text-white/80 mb-2">Recommendation</h4>
                        <p className="text-white/90 leading-relaxed">{pitchSummary.recommendation}</p>
                      </div>
                    </CardContent>
                  </Card>
                </motion.div>
              )}

            {/* Accordion Sections */}
            <div className="space-y-4">
              
              {/* SEO Section */}
              <Card className="border-0 shadow-sm overflow-hidden transition-all duration-300 hover:shadow-md group">
                <div 
                  className="p-6 cursor-pointer bg-white hover:bg-gray-50 transition-colors"
                  onClick={() => setExpandedSections(prev => ({ ...prev, seo: !prev.seo }))}
                >
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-4">
                      <div className="w-12 h-12 rounded-full bg-blue-50 flex items-center justify-center text-blue-600 group-hover:scale-110 transition-transform">
                        <Target className="w-6 h-6" />
                      </div>
                      <div>
                        <h3 className="text-lg font-bold text-[#33475B]">SEO Readiness</h3>
                        <div className="flex items-center gap-2 mt-1">
                          <div className="w-24 h-1.5 bg-gray-100 rounded-full overflow-hidden">
                            <div className="h-full bg-blue-500 rounded-full" style={{ width: `${results.seoScore}%` }} />
                          </div>
                          <span className="text-sm font-medium text-blue-600">{results.seoScore}/100</span>
                        </div>
                      </div>
                    </div>
                    <motion.div animate={{ rotate: expandedSections.seo ? 180 : 0 }}>
                      <ChevronDown className="text-gray-400" />
                    </motion.div>
                  </div>
                  
                  <AnimatePresence>
                    {!expandedSections.seo && (
                      <motion.div 
                        initial={{ height: 0, opacity: 0 }}
                        animate={{ height: 'auto', opacity: 1 }}
                        exit={{ height: 0, opacity: 0 }}
                        className="mt-4 pl-16 space-y-1 overflow-hidden"
                      >
                        {results.seoFindings.headlineBullets.map((bullet, i) => (
                          <div key={i} className="flex items-center gap-2 text-sm text-gray-600">
                            <div className="w-1.5 h-1.5 rounded-full bg-blue-400" />
                            {bullet}
                          </div>
                        ))}
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>

                <AnimatePresence>
                  {expandedSections.seo && (
                    <motion.div 
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: 'auto', opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }}
                      className="overflow-hidden"
                    >
                      <div className="px-6 pb-6 pt-0 pl-16">
                        <div className="space-y-1 mt-4 border-t border-gray-100 pt-4">
                          {results.seoFindings.subRankers.onPageStructure && (
                            <SubRankerRow label="On-Page Structure" data={results.seoFindings.subRankers.onPageStructure} />
                          )}
                          {results.seoFindings.subRankers.internalLinking && (
                            <SubRankerRow label="Internal Linking" data={results.seoFindings.subRankers.internalLinking} />
                          )}
                          {results.seoFindings.subRankers.structuredData && (
                            <SubRankerRow label="Structured Data" data={results.seoFindings.subRankers.structuredData} />
                          )}
                          {results.seoFindings.subRankers.performance && (
                            <SubRankerRow label="Performance" data={results.seoFindings.subRankers.performance} />
                          )}
                        </div>
                        
                        {/* Heading Surgery Panel */}
                        {results.headingInsights && results.headingInsights.length > 0 && (
                          <div className="mt-6 pt-6 border-t border-gray-200">
                            <h4 className="text-sm font-bold text-[#33475B] uppercase tracking-wide mb-4 flex items-center gap-2">
                              <Target className="w-4 h-4" />
                              Heading Surgery
                            </h4>
                            <div className="space-y-4">
                              {results.headingInsights.map((insight, i) => {
                                const ratingColors = {
                                  weak: { bg: 'bg-rose-50', text: 'text-rose-700', border: 'border-rose-200' },
                                  ok: { bg: 'bg-amber-50', text: 'text-amber-700', border: 'border-amber-200' },
                                  strong: { bg: 'bg-emerald-50', text: 'text-emerald-700', border: 'border-emerald-200' }
                                }
                                const strength = insight.rating < 60 ? 'weak' : insight.rating < 80 ? 'ok' : 'strong'
                                const colors = ratingColors[strength]
                                
                                return (
                                  <div key={i} className={`p-4 rounded-lg border ${colors.border} ${colors.bg} bg-opacity-50`}>
                                    <div className="flex items-start justify-between gap-4 mb-3">
                                      <div className="flex-1">
                                        <div className="flex items-center gap-2 mb-1">
                                          <Badge className="bg-blue-100 text-blue-700 border-blue-200 text-xs font-medium">
                                            {insight.level.toUpperCase()}
                                          </Badge>
                                          {insight.role === 'primary' && (
                                            <Badge className="bg-purple-100 text-purple-700 border-purple-200 text-xs font-medium">
                                              PRIMARY
                                            </Badge>
                                          )}
                                        </div>
                                        <div className="font-semibold text-[#33475B] mb-1">"{insight.text}"</div>
                                        <div className="flex items-center gap-2">
                                          <Badge className={`${colors.bg} ${colors.text} border ${colors.border} text-xs font-medium`}>
                                            {strength.toUpperCase()}
                                          </Badge>
                                          <span className="text-xs text-gray-500">{insight.rating}/100</span>
                                        </div>
                                      </div>
                                    </div>
                                    <p className="text-sm text-gray-600 mb-3">{insight.comment}</p>
                                    <div className="flex items-center gap-2 pt-2 border-t border-gray-200">
                                      <span className="text-xs font-medium text-gray-500">Improved:</span>
                                      <span className="text-sm font-semibold text-[#33475B] bg-white px-3 py-1 rounded border border-gray-200">
                                        "{insight.suggestion}"
                                      </span>
                                    </div>
                                  </div>
                                )
                              })}
                            </div>
                          </div>
                        )}
                        
                        {/* Content Opportunities Panel */}
                        {results.contentGapInsights && results.contentGapInsights.length > 0 && (
                          <div className="mt-6 pt-6 border-t border-gray-200">
                            <h4 className="text-sm font-bold text-[#33475B] uppercase tracking-wide mb-4 flex items-center gap-2">
                              <Target className="w-4 h-4" />
                              Content Opportunities
                            </h4>
                            <div className="space-y-4">
                              {results.contentGapInsights.map((gap, i) => {
                                const importanceColors = {
                                  high: { bg: 'bg-rose-50', text: 'text-rose-700', border: 'border-rose-200' },
                                  medium: { bg: 'bg-amber-50', text: 'text-amber-700', border: 'border-amber-200' },
                                  low: { bg: 'bg-blue-50', text: 'text-blue-700', border: 'border-blue-200' }
                                }
                                const colors = importanceColors[gap.importance]
                                
                                return (
                                  <div key={i} className={`p-4 rounded-lg border ${colors.border} ${colors.bg} bg-opacity-50`}>
                                    <div className="flex items-start justify-between gap-4 mb-2">
                                      <div className="flex-1">
                                        <div className="font-semibold text-[#33475B] mb-2">{gap.topic}</div>
                                        <div className="flex items-center gap-2 mb-2">
                                          <Badge className={`${colors.bg} ${colors.text} border ${colors.border} text-xs font-medium`}>
                                            {gap.importance.toUpperCase()} PRIORITY
                                          </Badge>
                                        </div>
                                      </div>
                                    </div>
                                    <p className="text-sm text-gray-600 mb-2">{gap.reason}</p>
                                    <div className="text-xs text-gray-500 pt-2 border-t border-gray-200">
                                      <span className="font-medium">Recommended placement: </span>
                                      {gap.recommendedPlacement}
                                    </div>
                                  </div>
                                )
                              })}
                            </div>
                          </div>
                        )}
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </Card>

              {/* Conversion Section */}
              <Card className="border-0 shadow-sm overflow-hidden transition-all duration-300 hover:shadow-md group">
                <div 
                  className="p-6 cursor-pointer bg-white hover:bg-gray-50 transition-colors"
                  onClick={() => setExpandedSections(prev => ({ ...prev, conversion: !prev.conversion }))}
                >
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-4">
                      <div className="w-12 h-12 rounded-full bg-orange-50 flex items-center justify-center text-[#FF7A59] group-hover:scale-110 transition-transform">
                        <Zap className="w-6 h-6" />
                      </div>
                      <div>
                        <h3 className="text-lg font-bold text-[#33475B]">Conversion Power</h3>
                        <div className="flex items-center gap-2 mt-1">
                          <div className="w-24 h-1.5 bg-gray-100 rounded-full overflow-hidden">
                            <div className="h-full bg-[#FF7A59] rounded-full" style={{ width: `${results.conversionScore}%` }} />
                          </div>
                          <span className="text-sm font-medium text-[#FF7A59]">{results.conversionScore}/100</span>
                        </div>
                      </div>
                    </div>
                    <motion.div animate={{ rotate: expandedSections.conversion ? 180 : 0 }}>
                      <ChevronDown className="text-gray-400" />
                    </motion.div>
                  </div>
                  
                  <AnimatePresence>
                    {!expandedSections.conversion && (
                      <motion.div 
                        initial={{ height: 0, opacity: 0 }}
                        animate={{ height: 'auto', opacity: 1 }}
                        exit={{ height: 0, opacity: 0 }}
                        className="mt-4 pl-16 space-y-1 overflow-hidden"
                      >
                        {results.conversionFindings.headlineBullets.map((bullet, i) => (
                          <div key={i} className="flex items-center gap-2 text-sm text-gray-600">
                            <div className="w-1.5 h-1.5 rounded-full bg-[#FF7A59]" />
                            {bullet}
                          </div>
                        ))}
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>

                <AnimatePresence>
                  {expandedSections.conversion && (
                    <motion.div 
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: 'auto', opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }}
                      className="overflow-hidden"
                    >
                      <div className="px-6 pb-6 pt-0 pl-16">
                        <div className="space-y-1 mt-4 border-t border-gray-100 pt-4">
                          {results.conversionFindings.subRankers.ctaPlacement && (
                            <SubRankerRow label="CTA Placement" data={results.conversionFindings.subRankers.ctaPlacement} />
                          )}
                          {results.conversionFindings.subRankers.formFriction && (
                            <SubRankerRow label="Form Friction" data={results.conversionFindings.subRankers.formFriction} />
                          )}
                          {results.conversionFindings.subRankers.trustSignals && (
                            <SubRankerRow label="Trust Signals" data={results.conversionFindings.subRankers.trustSignals} />
                          )}
                          {results.conversionFindings.subRankers.mobileExperience && (
                            <SubRankerRow label="Mobile Experience" data={results.conversionFindings.subRankers.mobileExperience} />
                          )}
                        </div>
                        
                        {/* CTA Surgery Panel */}
                        {results.ctaInsights && results.ctaInsights.length > 0 && (
                          <div className="mt-6 pt-6 border-t border-gray-200">
                            <h4 className="text-sm font-bold text-[#33475B] uppercase tracking-wide mb-4 flex items-center gap-2">
                              <Target className="w-4 h-4" />
                              CTA Surgery
                            </h4>
                            <div className="space-y-4">
                              {results.ctaInsights.map((insight, i) => {
                                const strengthColors = {
                                  weak: { bg: 'bg-rose-50', text: 'text-rose-700', border: 'border-rose-200' },
                                  ok: { bg: 'bg-amber-50', text: 'text-amber-700', border: 'border-amber-200' },
                                  strong: { bg: 'bg-emerald-50', text: 'text-emerald-700', border: 'border-emerald-200' }
                                }
                                const colors = strengthColors[insight.strength]
                                
                                return (
                                  <div key={i} className={`p-4 rounded-lg border ${colors.border} ${colors.bg} bg-opacity-50`}>
                                    <div className="flex items-start justify-between gap-4 mb-3">
                                      <div className="flex-1">
                                        <div className="font-semibold text-[#33475B] mb-1">"{insight.text}"</div>
                                        <div className="flex items-center gap-2">
                                          <Badge className={`${colors.bg} ${colors.text} border ${colors.border} text-xs font-medium`}>
                                            {insight.strength.toUpperCase()}
                                          </Badge>
                                          <span className="text-xs text-gray-500">{insight.rating}/100</span>
                                        </div>
                                      </div>
                                    </div>
                                    <p className="text-sm text-gray-600 mb-3">{insight.comment}</p>
                                    <div className="flex items-center gap-2 pt-2 border-t border-gray-200">
                                      <span className="text-xs font-medium text-gray-500">Suggested:</span>
                                      <span className="text-sm font-semibold text-[#33475B] bg-white px-3 py-1 rounded border border-gray-200">
                                        "{insight.suggestion}"
                                      </span>
                                    </div>
                                  </div>
                                )
                              })}
                            </div>
                          </div>
                        )}
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </Card>

              {/* HubSpot Section */}
              <Card className="border-0 shadow-sm overflow-hidden transition-all duration-300 hover:shadow-md group">
                <div 
                  className="p-6 cursor-pointer bg-white hover:bg-gray-50 transition-colors"
                  onClick={() => setExpandedSections(prev => ({ ...prev, hubspot: !prev.hubspot }))}
                >
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-4">
                      <div className="w-12 h-12 rounded-full bg-teal-50 flex items-center justify-center text-teal-600 group-hover:scale-110 transition-transform">
                        <Layout className="w-6 h-6" />
                      </div>
                      <div>
                        <h3 className="text-lg font-bold text-[#33475B]">HubSpot Execution</h3>
                        <div className="flex items-center gap-2 mt-1">
                          <div className="w-24 h-1.5 bg-gray-100 rounded-full overflow-hidden">
                            <div className="h-full bg-teal-500 rounded-full" style={{ width: `${results.hubspotScore}%` }} />
                          </div>
                          <span className="text-sm font-medium text-teal-600">{results.hubspotScore}/100</span>
                        </div>
                      </div>
                    </div>
                    <motion.div animate={{ rotate: expandedSections.hubspot ? 180 : 0 }}>
                      <ChevronDown className="text-gray-400" />
                    </motion.div>
                  </div>
                  
                  <AnimatePresence>
                    {!expandedSections.hubspot && (
                      <motion.div 
                        initial={{ height: 0, opacity: 0 }}
                        animate={{ height: 'auto', opacity: 1 }}
                        exit={{ height: 0, opacity: 0 }}
                        className="mt-4 pl-16 space-y-1 overflow-hidden"
                      >
                        {results.hubspotFindings.headlineBullets.map((bullet, i) => (
                          <div key={i} className="flex items-center gap-2 text-sm text-gray-600">
                            <div className="w-1.5 h-1.5 rounded-full bg-teal-500" />
                            {bullet}
                          </div>
                        ))}
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>

                <AnimatePresence>
                  {expandedSections.hubspot && (
                    <motion.div 
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: 'auto', opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }}
                      className="overflow-hidden"
                    >
                      <div className="px-6 pb-6 pt-0 pl-16">
                        <div className="space-y-1 mt-4 border-t border-gray-100 pt-4">
                          {results.hubspotFindings.subRankers.hubspotFormsUsage && (
                            <SubRankerRow label="HubSpot Forms" data={results.hubspotFindings.subRankers.hubspotFormsUsage} />
                          )}
                          {results.hubspotFindings.subRankers.hubspotCTAsUsage && (
                            <SubRankerRow label="Smart CTAs" data={results.hubspotFindings.subRankers.hubspotCTAsUsage} />
                          )}
                          {results.hubspotFindings.subRankers.bookingFlow && (
                            <SubRankerRow label="Booking Flow" data={results.hubspotFindings.subRankers.bookingFlow} />
                          )}
                          {results.hubspotFindings.subRankers.automationReadiness && (
                            <SubRankerRow label="Automation Ready" data={results.hubspotFindings.subRankers.automationReadiness} />
                          )}
                        </div>
                        
                        {/* HubSpot Surgery Panel */}
                        {results.hubspotSurgeryInsights && results.hubspotSurgeryInsights.length > 0 && (
                          <div className="mt-6 pt-6 border-t border-gray-200">
                            <h4 className="text-sm font-bold text-[#33475B] uppercase tracking-wide mb-4 flex items-center gap-2">
                              <Target className="w-4 h-4" />
                              HubSpot Surgery
                            </h4>
                            <div className="space-y-4">
                              {results.hubspotSurgeryInsights.map((insight, i) => {
                                const severityColors = {
                                  warning: { bg: 'bg-rose-50', text: 'text-rose-700', border: 'border-rose-200', label: 'CRITICAL' },
                                  'missed-opportunity': { bg: 'bg-amber-50', text: 'text-amber-700', border: 'border-amber-200', label: 'OPPORTUNITY' },
                                  'nice-to-have': { bg: 'bg-blue-50', text: 'text-blue-700', border: 'border-blue-200', label: 'ENHANCEMENT' }
                                }
                                const colors = severityColors[insight.severity]
                                const priorityColors = {
                                  1: { bg: 'bg-red-500', text: 'text-white' },
                                  2: { bg: 'bg-amber-500', text: 'text-white' },
                                  3: { bg: 'bg-amber-500', text: 'text-white' },
                                  4: { bg: 'bg-blue-500', text: 'text-white' },
                                  5: { bg: 'bg-blue-500', text: 'text-white' },
                                }
                                const priorityColor = priorityColors[insight.priority] || priorityColors[5]
                                
                                const featureLabels: Record<string, string> = {
                                  forms: 'Forms',
                                  ctas: 'CTAs',
                                  tracking: 'Tracking',
                                  meetings: 'Meetings',
                                  chat: 'Chat',
                                  lists: 'Lists',
                                  workflows: 'Workflows',
                                  other: 'Other'
                                }
                                
                                return (
                                  <div key={i} className={`p-4 rounded-lg border ${colors.border} ${colors.bg} bg-opacity-50`}>
                                    <div className="flex items-start justify-between gap-4 mb-3">
                                      <div className="flex-1">
                                        <div className="flex items-center gap-2 mb-2 flex-wrap">
                                          <Badge className="bg-teal-100 text-teal-700 border-teal-200 text-xs font-medium">
                                            {featureLabels[insight.feature] || insight.feature.toUpperCase()}
                                          </Badge>
                                          <Badge className={`${colors.bg} ${colors.text} border ${colors.border} text-xs font-medium`}>
                                            {colors.label}
                                          </Badge>
                                          <div className={`w-6 h-6 rounded-full ${priorityColor.bg} ${priorityColor.text} flex items-center justify-center font-bold text-xs ml-auto`}>
                                            P{insight.priority}
                                          </div>
                                        </div>
                                        <div className="font-semibold text-[#33475B] mb-2">{insight.label}</div>
                                        <p className="text-sm text-gray-600 mb-2">{insight.currentState}</p>
                                        <div className="flex items-center gap-2 pt-2 border-t border-gray-200">
                                          <span className="text-xs font-medium text-gray-500">Next step:</span>
                                          <span className="text-sm font-semibold text-[#33475B] bg-white px-3 py-1 rounded border border-gray-200">
                                            {insight.recommendation}
                                          </span>
                                        </div>
                                      </div>
                                    </div>
                                  </div>
                                )
                              })}
                            </div>
                          </div>
                        )}
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </Card>
            </div>

            {/* Top 3 Actions Module */}
            {(() => {
              const isHubspotLike =
                results.hubspotScore > 0 ||
                results.pageType.toLowerCase().includes("hubspot") ||
                results.pageType.toLowerCase().includes("hub page")
              const topActionsTitle = isHubspotLike
                ? "Top 3 Moves to Improve This Hub Page"
                : "Top 3 Moves to Improve This Page"
              
              return (
                <motion.div whileHover={{ y: -5 }} transition={{ duration: 0.2 }}>
                  <Card className="bg-[#33475B] text-white border-0 shadow-lg">
                    <CardHeader>
                      <CardTitle className="text-xl flex items-center gap-2">
                        <Target className="w-5 h-5 text-[#FF7A59]" />
                        {topActionsTitle}
                      </CardTitle>
                    </CardHeader>
                <CardContent>
                  {results.topActionInsights && results.topActionInsights.length > 0 ? (
                    <div className="space-y-3">
                      {results.topActionInsights.map((insight) => {
                        const isCompleted = completedActions.has(insight.id)
                        const areaColors = {
                          seo: { bg: 'bg-blue-500/20', border: 'border-blue-400/30', text: 'text-blue-300' },
                          conversion: { bg: 'bg-[#FF7A59]/20', border: 'border-[#FF7A59]/30', text: 'text-[#FF7A59]' },
                          hubspot: { bg: 'bg-teal-500/20', border: 'border-teal-400/30', text: 'text-teal-300' },
                          performance: { bg: 'bg-purple-500/20', border: 'border-purple-400/30', text: 'text-purple-300' },
                          content: { bg: 'bg-amber-500/20', border: 'border-amber-400/30', text: 'text-amber-300' },
                          other: { bg: 'bg-gray-500/20', border: 'border-gray-400/30', text: 'text-gray-300' },
                        }
                        const colors = areaColors[insight.area] || areaColors.other
                        const priorityColors = {
                          1: { bg: 'bg-red-500', text: 'text-white' },
                          2: { bg: 'bg-amber-500', text: 'text-white' },
                          3: { bg: 'bg-amber-500', text: 'text-white' },
                          4: { bg: 'bg-blue-500', text: 'text-white' },
                          5: { bg: 'bg-blue-500', text: 'text-white' },
                        }
                        const priorityColor = priorityColors[insight.priority] || priorityColors[5]
                        
                        return (
                          <div
                            key={insight.id}
                            className={`flex items-start gap-4 bg-white/5 p-4 rounded-lg border border-white/10 transition-all ${
                              isCompleted ? 'opacity-60' : ''
                            }`}
                          >
                            <div className="flex items-center gap-3 flex-shrink-0">
                              <div className={`w-8 h-8 rounded-full ${priorityColor.bg} ${priorityColor.text} flex items-center justify-center font-bold text-sm`}>
                                P{insight.priority}
                              </div>
                              <button
                                onClick={() => {
                                  const newCompleted = new Set(completedActions)
                                  if (isCompleted) {
                                    newCompleted.delete(insight.id)
                                  } else {
                                    newCompleted.add(insight.id)
                                  }
                                  setCompletedActions(newCompleted)
                                }}
                                className={`w-5 h-5 rounded border-2 flex items-center justify-center transition-colors ${
                                  isCompleted
                                    ? 'bg-[#FF7A59] border-[#FF7A59]'
                                    : 'border-white/40 hover:border-white/60'
                                }`}
                                aria-label={isCompleted ? 'Mark as incomplete' : 'Mark as done'}
                              >
                                {isCompleted && (
                                  <svg className="w-3 h-3 text-white" fill="currentColor" viewBox="0 0 20 20">
                                    <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                                  </svg>
                                )}
                              </button>
                            </div>
                            <div className="flex-1 min-w-0">
                              <div className="flex items-center gap-2 mb-1 flex-wrap">
                                <Badge className={`${colors.bg} ${colors.text} border ${colors.border} text-xs font-medium`}>
                                  {insight.area.toUpperCase()}
                                </Badge>
                              </div>
                              <p className={`text-gray-100 pt-1 ${isCompleted ? 'line-through' : ''}`}>
                                <span className="font-semibold">{insight.action}</span>
                                {' → '}
                                <span className="text-gray-300">{insight.impact}</span>
                              </p>
                            </div>
                          </div>
                        )
                      })}
                    </div>
                  ) : (
                    <div className="space-y-4">
                      {results.topActions.map((action, i) => (
                        <div key={i} className="flex items-start gap-4 bg-white/5 p-4 rounded-lg border border-white/10">
                          <div className="flex-shrink-0 w-8 h-8 rounded-full bg-[#FF7A59] flex items-center justify-center font-bold text-white">
                            {i + 1}
                          </div>
                          <p className="text-gray-100 pt-1">{action}</p>
                        </div>
                      ))}
                    </div>
                  )}
                </CardContent>
              </Card>
            </motion.div>
              )
            })()}

            {/* High-Level Summary */}
            <div className="grid md:grid-cols-2 gap-6">
              <motion.div whileHover={{ y: -5 }} transition={{ duration: 0.2 }} className="h-full">
                <Card className="bg-white border-0 shadow-sm h-full">
                  <CardHeader>
                    <CardTitle className="text-lg text-[#33475B] flex items-center gap-2">
                      <CheckCircle2 className="w-5 h-5 text-emerald-500" />
                      What's Working
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <ul className="space-y-3">
                      {results.whatIsWorking.map((item, i) => (
                        <li key={i} className="flex items-start gap-2 text-sm text-gray-600">
                          <span className="text-emerald-500 mt-0.5">✓</span>
                          {item}
                        </li>
                      ))}
                    </ul>
                  </CardContent>
                </Card>
              </motion.div>

              <motion.div whileHover={{ y: -5 }} transition={{ duration: 0.2 }} className="h-full">
                <Card className="bg-white border-0 shadow-sm h-full">
                  <CardHeader>
                    <CardTitle className="text-lg text-[#33475B] flex items-center gap-2">
                      <AlertCircle className="w-5 h-5 text-rose-500" />
                      What's Holding Back Growth
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <ul className="space-y-3">
                      {results.whatIsHoldingBack.map((item, i) => (
                        <li key={i} className="flex items-start gap-2 text-sm text-gray-600">
                          <span className="text-rose-500 mt-0.5">!</span>
                          {item}
                        </li>
                      ))}
                    </ul>
                  </CardContent>
                </Card>
              </motion.div>
            </div>

            <div className="pt-8 border-t border-gray-200">
              <div className="flex justify-center mb-4">
                <button 
                  onClick={() => setShowDebug(!showDebug)}
                  className="text-xs text-gray-400 hover:text-gray-600 flex items-center gap-1.5 transition-colors"
                >
                  <Bug className="w-3 h-3" />
                  {showDebug ? 'Hide' : 'Show'} technical signals (debug)
                </button>
              </div>
              
              <AnimatePresence>
                {showDebug && (
                  <motion.div 
                    initial={{ height: 0, opacity: 0 }}
                    animate={{ height: 'auto', opacity: 1 }}
                    exit={{ height: 0, opacity: 0 }}
                    className="overflow-hidden"
                  >
                    <Card className="bg-gray-50 border-gray-200 shadow-inner mb-8">
                      <CardContent className="p-4">
                        <h4 className="text-xs font-bold text-gray-500 uppercase tracking-wider mb-3">Raw Technical Signals</h4>
                        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
                          {results.debugSignals ? (
                            <>
                              <div className="flex items-center justify-between p-2 bg-white rounded border border-gray-100">
                                <span className="text-gray-600">H1 Tag</span>
                                {results.debugSignals.hasH1 ? <CheckCircle2 className="w-4 h-4 text-emerald-500" /> : <XCircle className="w-4 h-4 text-rose-500" />}
                              </div>
                              <div className="flex items-center justify-between p-2 bg-white rounded border border-gray-100">
                                <span className="text-gray-600">Form Detected</span>
                                {results.debugSignals.hasForm ? <CheckCircle2 className="w-4 h-4 text-emerald-500" /> : <XCircle className="w-4 h-4 text-rose-500" />}
                              </div>
                              <div className="flex items-center justify-between p-2 bg-white rounded border border-gray-100">
                                <span className="text-gray-600">JSON-LD</span>
                                {results.debugSignals.hasJsonLd ? <CheckCircle2 className="w-4 h-4 text-emerald-500" /> : <XCircle className="w-4 h-4 text-rose-500" />}
                              </div>
                              <div className="flex items-center justify-between p-2 bg-white rounded border border-gray-100">
                                <span className="text-gray-600">HubSpot Script</span>
                                {results.debugSignals.hasHubSpotScript ? <CheckCircle2 className="w-4 h-4 text-emerald-500" /> : <XCircle className="w-4 h-4 text-rose-500" />}
                              </div>
                            </>
                          ) : (
                            <div className="col-span-4 text-center text-gray-400 italic">No debug signals available</div>
                          )}
                        </div>
                        <p className="text-xs text-gray-400 mt-3 text-center">
                          TODO: Connect to real scraper logic in Cursor
                        </p>
                      </CardContent>
                    </Card>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            {/* About Tool Strip */}
            <div className="text-center pt-6 pb-6" id="about-section">
              <h4 className="text-[#33475B] font-semibold mb-2">How to use this audit</h4>
              <p className="text-gray-500 text-sm max-w-2xl mx-auto mb-6">
                This is a presentation tool meant to start deeper HubSpot strategy conversations. 
                It doesn't connect to your HubSpot portal or modify your site.
              </p>
              <Button variant="outline" disabled className="text-gray-400 border-gray-200">
                Download example PDF (coming soon)
              </Button>
            </div>

          </motion.div>
        )}
      </main>

      {/* Footer */}
      <footer className="bg-white border-t border-gray-200 py-8 mt-auto">
        <div className="mx-auto max-w-6xl px-6 text-center">
          <p className="text-sm text-gray-400">HubPulse © {new Date().getFullYear()} • Built for HubSpot Strategy</p>
        </div>
      </footer>
    </div>
  )
}
