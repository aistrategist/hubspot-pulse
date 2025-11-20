export type BenchmarkBand = 'below_average' | 'average' | 'above_average'

export type SubRanker = {
  score: number
  description: string
}

type Findings = {
  headlineBullets: string[]
  subRankers: {
    onPageStructure?: SubRanker
    internalLinking?: SubRanker
    structuredData?: SubRanker
    performance?: SubRanker
    ctaPlacement?: SubRanker
    formFriction?: SubRanker
    trustSignals?: SubRanker
    mobileExperience?: SubRanker
    hubspotFormsUsage?: SubRanker
    hubspotCTAsUsage?: SubRanker
    bookingFlow?: SubRanker
    automationReadiness?: SubRanker
  }
}

type DebugSignals = {
  hasH1: boolean
  hasForm: boolean
  hasJsonLd: boolean
  hasHubSpotScript: boolean
}

export interface CtaInsight {
  text: string
  rating: number       // 0–100
  strength: "weak" | "ok" | "strong"
  comment: string      // short narrative explanation
  suggestion: string   // improved CTA copy
}

export interface HeadingInsight {
  level: "h1" | "h2" | "h3"
  text: string
  rating: number // 0-100
  role: "primary" | "supporting"
  comment: string    // explanation: current state / why it matters / what could be improved
  suggestion: string // improved headline text
}

export interface ContentGapInsight {
  topic: string
  importance: "high" | "medium" | "low"
  reason: string               // why this topic matters for this page
  recommendedPlacement: string // e.g. "New H2 section", "FAQ block", "Sidebar module"
}

export type ActionArea = "seo" | "conversion" | "hubspot" | "performance" | "content" | "other"

export interface TopActionInsight {
  id: string              // stable id for client-side keys
  area: ActionArea        // where this action mainly applies
  priority: 1 | 2 | 3 | 4 | 5 // 1 = highest priority
  action: string          // concise action description
  impact: string          // concise impact description
}

export type HubspotFeatureType =
  | "forms"
  | "ctas"
  | "tracking"
  | "meetings"
  | "chat"
  | "lists"
  | "workflows"
  | "other"

export interface HubspotSurgeryInsight {
  feature: HubspotFeatureType    // main category
  label: string                  // human label, e.g. "Lead Capture Forms"
  currentState: string           // what is true right now
  recommendation: string         // what to do next
  priority: 1 | 2 | 3 | 4 | 5    // 1 = highest
  severity: "warning" | "missed-opportunity" | "nice-to-have"
}

export interface PitchSummary {
  subject: string
  intro: string      // para 1 – context
  findings: string   // para 2 – key insights
  recommendation: string // para 3 – next steps / pitch
}

export type AnalyzeResponse = {
  seoScore: number
  conversionScore: number
  hubspotScore: number
  pageType: string
  pageTypeExplanation: string
  masterSummary: string
  benchmarkBand: BenchmarkBand
  whatIsWorking: string[]
  whatIsHoldingBack: string[]
  topActions: string[]
  seoFindings: Findings
  conversionFindings: Findings
  hubspotFindings: Findings
  debugSignals?: DebugSignals
  ctaInsights?: CtaInsight[]
  headingInsights?: HeadingInsight[]
  contentGapInsights?: ContentGapInsight[]
  topActionInsights?: TopActionInsight[]
  hubspotSurgeryInsights?: HubspotSurgeryInsight[]
}

