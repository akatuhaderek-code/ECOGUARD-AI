import { useEffect, useRef, useState } from "react";
import {
  Database,
  Globe,
  Loader2,
  MapPin,
  RefreshCw,
  TrendingUp,
} from "lucide-react";
import {
  EnvironmentalReport,
  InsightsResult,
  UGANDAN_LANGUAGES,
  UgandanLanguage,
} from "../types";
import { PriorityBadge } from "./PriorityBadge";
import { formatReportDate } from "./VerdictCard";

interface InsightsTabProps {
  reports: EnvironmentalReport[];
  insights: InsightsResult | null;
  language: UgandanLanguage;
  onLanguageChange: (language: UgandanLanguage) => void;
  onInsightsGenerated: (result: InsightsResult) => void;
  onLoadDemoData: () => void;
}

export function InsightsTab({
  reports,
  insights,
  language,
  onLanguageChange,
  onInsightsGenerated,
  onLoadDemoData,
}: InsightsTabProps) {
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const autoRequestedRef = useRef(false);

  async function generateInsights(targetLanguage: UgandanLanguage = language) {
    if (reports.length === 0) return;
    setIsLoading(true);
    setError(null);
    try {
      const response = await fetch("/api/insights", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          language: targetLanguage,
          reports: reports.map((r) => ({
            location: r.location,
            createdAt: r.createdAt,
            subject: r.subject,
            what_i_see: r.what_i_see,
            possible_threats: r.possible_threats,
            priority: r.priority,
            confidence: r.confidence,
            why_it_matters: r.why_it_matters,
            reporting_authority: r.reporting_authority,
          })),
        }),
      });

      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.error || "Failed to generate emerging-threat insights.");
      }

      onInsightsGenerated({
        headline: data.headline,
        executive_summary: data.executive_summary,
        narratives: Array.isArray(data.narratives) ? data.narratives : [],
        local_language: data.local_language || targetLanguage,
        local_language_briefing: data.local_language_briefing || "",
        generatedAt: new Date().toISOString(),
        reportCount: reports.length,
      });
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Could not synthesize emerging-threat narratives."
      );
    } finally {
      setIsLoading(false);
    }
  }

  useEffect(() => {
    if (reports.length > 0 && !insights && !isLoading && !autoRequestedRef.current) {
      autoRequestedRef.current = true;
      generateInsights(language);
    }
    if (reports.length === 0) {
      autoRequestedRef.current = false;
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [reports.length, insights]);

  const isStale = Boolean(
    insights &&
      (insights.reportCount !== reports.length ||
        (insights.local_language || "English only") !== language)
  );

  const briefingText =
    (insights?.local_language_briefing || insights?.luganda_briefing || "").trim();
  const briefingLangLabel =
    insights?.local_language && insights.local_language !== "English only"
      ? insights.local_language
      : insights?.luganda_briefing
        ? "Luganda"
        : "";

  if (reports.length === 0) {
    return (
      <section className="rounded-xl border border-emerald-950/10 bg-white p-10 text-center">
        <div className="mx-auto inline-flex h-11 w-11 items-center justify-center rounded-lg bg-emerald-50 text-emerald-800">
          <TrendingUp className="h-5 w-5" aria-hidden="true" />
        </div>
        <h2 className="mt-4 text-xl font-bold text-slate-900">
          No community reports to analyze yet
        </h2>
        <p className="mx-auto mt-2 max-w-md text-sm text-slate-600">
          Once you submit observations or load the 10 Ugandan demo reports, ECOGUARD AI will synthesize emerging threat patterns for NEMA and UWA coordination.
        </p>
        <button
          type="button"
          onClick={onLoadDemoData}
          className="mt-5 inline-flex items-center gap-2 rounded-lg bg-emerald-800 px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-emerald-900"
        >
          <Database className="h-4 w-4" aria-hidden="true" />
          Load demo data
        </button>
      </section>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header Controls */}
      <section className="flex flex-col gap-4 rounded-xl border border-emerald-950/10 bg-white p-6 lg:flex-row lg:items-center lg:justify-between">
        <div>
          <h1 className="text-xl font-bold tracking-tight text-slate-900 [text-wrap:balance]">
            Emerging-Threat Narratives
          </h1>
          <p className="mt-1 text-sm text-slate-600">
            Pattern synthesis across{" "}
            <span className="font-mono font-semibold text-slate-900 tabular-nums">
              {reports.length}
            </span>{" "}
            stored community reports to guide NEMA, UWA, and local verification teams.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3 shrink-0">
          <div className="relative">
            <Globe
              className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-emerald-700"
              aria-hidden="true"
            />
            <select
              aria-label="Briefing language"
              value={language}
              onChange={(e) =>
                onLanguageChange(e.target.value as UgandanLanguage)
              }
              disabled={isLoading}
              className="rounded-lg border border-slate-200 bg-white py-2 pl-9 pr-3 text-xs font-medium text-slate-800 focus:border-emerald-700 focus:outline-none"
            >
              {UGANDAN_LANGUAGES.map((lang) => (
                <option key={lang} value={lang}>
                  {lang === "English only" ? "English only" : `${lang} briefing`}
                </option>
              ))}
            </select>
          </div>

          <button
            type="button"
            onClick={() => generateInsights(language)}
            disabled={isLoading}
            className="inline-flex items-center gap-2 rounded-lg bg-emerald-800 px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-emerald-900 disabled:cursor-not-allowed disabled:opacity-70 whitespace-nowrap shrink-0"
          >
            {isLoading ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                Synthesizing trends...
              </>
            ) : (
              <>
                <RefreshCw className="h-4 w-4" aria-hidden="true" />
                {insights ? "Refresh Insights" : "Generate Insights"}
              </>
            )}
          </button>
        </div>
      </section>

      {error && (
        <div
          role="alert"
          className="rounded-xl border border-red-200 bg-red-50 px-5 py-4 text-sm text-red-800"
        >
          {error}
        </div>
      )}

      {isStale && !isLoading && (
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-amber-200 bg-amber-50 px-5 py-3 text-sm text-amber-900">
          <span>
            Reports or language preference changed since this briefing was generated.
          </span>
          <button
            type="button"
            onClick={() => generateInsights(language)}
            className="font-semibold text-amber-950 underline underline-offset-2 hover:text-amber-800"
          >
            Update briefing now
          </button>
        </div>
      )}

      {isLoading && !insights ? (
        <section className="flex min-h-[320px] flex-col items-center justify-center rounded-xl border border-emerald-950/10 bg-white p-8 text-center">
          <Loader2 className="h-9 w-9 animate-spin text-emerald-700" aria-hidden="true" />
          <h2 className="mt-4 text-lg font-semibold text-slate-900">
            Identifying emerging regional patterns
          </h2>
          <p className="mt-1.5 max-w-md text-sm text-slate-600">
            Connecting invasive weed sightings, water quality warnings, wildlife health alerts, and healthy baseline areas.
          </p>
        </section>
      ) : insights ? (
        <div className="space-y-6">
          {/* Executive Briefing */}
          <section className="rounded-xl border border-emerald-200 bg-white p-6">
            <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500 font-mono tabular-nums">
              <span>Regional early-warning synthesis</span>
              <span>
                Based on {insights.reportCount} reports ·{" "}
                {formatReportDate(insights.generatedAt)}
              </span>
            </div>
            <h2 className="mt-2.5 text-xl font-bold tracking-tight text-slate-900 [text-wrap:balance]">
              {insights.headline}
            </h2>
            <p className="mt-2.5 text-[15px] leading-relaxed text-slate-700">
              {insights.executive_summary}
            </p>
          </section>

          {/* Narrative Cards */}
          <section className="grid gap-4 md:grid-cols-2">
            {insights.narratives.map((item, idx) => (
              <article
                key={`${item.title}-${idx}`}
                className="flex flex-col justify-between rounded-xl border border-emerald-950/10 bg-white p-6"
              >
                <div>
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <PriorityBadge priority={item.severity} />
                    <span className="inline-flex items-center gap-1 text-xs text-slate-500">
                      <MapPin className="h-3.5 w-3.5 text-emerald-700 shrink-0" aria-hidden="true" />
                      <span>{item.affected_locations.join(" · ")}</span>
                    </span>
                  </div>

                  <h3 className="mt-3 text-lg font-bold tracking-tight text-slate-900">
                    {item.title}
                  </h3>
                  <p className="mt-2 text-[15px] leading-relaxed text-slate-700">
                    {item.narrative}
                  </p>
                </div>

                <div className="mt-5 border-t border-slate-100 pt-4">
                  <p className="text-xs font-semibold text-emerald-900">
                    Suggested local coordination
                  </p>
                  <p className="mt-1 text-sm leading-relaxed text-slate-700">
                    {item.suggested_coordination}
                  </p>
                </div>
              </article>
            ))}
          </section>

          {/* Optional Local Language Community Briefing */}
          {briefingText && briefingLangLabel && (
            <section className="rounded-xl border border-emerald-950/10 bg-white p-6">
              <h3 className="text-sm font-semibold text-emerald-900">
                Community briefing in {briefingLangLabel}
              </h3>
              <p className="mt-2 rounded-lg bg-emerald-50/70 px-4 py-3 text-[15px] leading-relaxed text-emerald-950">
                {briefingText}
              </p>
            </section>
          )}
        </div>
      ) : null}
    </div>
  );
}
