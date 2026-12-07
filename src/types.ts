export type ConfidenceLevel = "LOW" | "MEDIUM" | "HIGH";
export type PriorityLevel = "LOW" | "MEDIUM" | "HIGH";
export type ReportingAuthority = "UWA" | "NEMA" | "BOTH" | "LOCAL_EXTENSION";

export const UGANDAN_LANGUAGES = [
  "English only",
  "Rukiga",
  "Acholi",
  "Alur",
  "Lusoga",
  "Luganda",
  "Runyankole",
  "Lango",
  "Ateso",
  "Lugbara",
] as const;

export type UgandanLanguage = (typeof UGANDAN_LANGUAGES)[number];

export interface LocationDetails {
  region: string;
  district: string;
  subcounty: string;
}

export interface AssessmentResult {
  subject: string;
  what_i_see: string;
  possible_threats: string[];
  pattern_analysis?: string;
  location_details?: LocationDetails;
  confidence: ConfidenceLevel;
  priority: PriorityLevel;
  reporting_authority?: ReportingAuthority;
  authority_reason?: string;
  why_it_matters: string;
  recommended_action: string;
  interim_remedies?: string;
  local_language?: string;
  local_language_summary?: string;
  luganda_summary?: string;
}

export interface EnvironmentalReport extends AssessmentResult {
  id: string;
  location: string;
  description: string;
  photoDataUrl?: string;
  photoDataUrls?: string[];
  createdAt: string;
  isDemo?: boolean;
}

export interface EmergingNarrative {
  title: string;
  severity: PriorityLevel;
  affected_locations: string[];
  narrative: string;
  suggested_coordination: string;
}

export interface InsightsResult {
  headline: string;
  executive_summary: string;
  narratives: EmergingNarrative[];
  local_language?: string;
  local_language_briefing?: string;
  luganda_briefing?: string;
  generatedAt: string;
  reportCount: number;
}
