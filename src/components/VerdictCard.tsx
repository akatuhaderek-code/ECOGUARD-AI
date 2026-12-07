import { useState } from "react";
import {
  Check,
  Copy,
  LifeBuoy,
  Mail,
  MapPin,
  Phone,
  ShieldAlert,
} from "lucide-react";
import { getRelevantHotlines } from "../data/authorityHotlines";
import { EnvironmentalReport, ReportingAuthority } from "../types";
import { AuthorityBadge, ConfidenceBadge, PriorityBadge } from "./PriorityBadge";

interface VerdictCardProps {
  report: EnvironmentalReport;
}

const CARD_THEME: Record<
  EnvironmentalReport["priority"],
  {
    outerBorder: string;
    headerBg: string;
    headerBorder: string;
  }
> = {
  HIGH: {
    outerBorder: "border-red-300",
    headerBg: "bg-red-50/75",
    headerBorder: "border-red-200",
  },
  MEDIUM: {
    outerBorder: "border-amber-300",
    headerBg: "bg-amber-50/75",
    headerBorder: "border-amber-200",
  },
  LOW: {
    outerBorder: "border-emerald-300",
    headerBg: "bg-emerald-50/75",
    headerBorder: "border-emerald-200",
  },
};

const AUTHORITY_LABEL: Record<ReportingAuthority, string> = {
  UWA: "Uganda Wildlife Authority (UWA) — Animal & Wildlife Issues",
  NEMA: "National Environment Management Authority (NEMA) — Environmental Issues",
  BOTH: "Uganda Wildlife Authority (UWA) & NEMA — Wildlife + Environment",
  LOCAL_EXTENSION: "Sub-County Agricultural / Veterinary Extension Office",
};

export function formatReportDate(iso: string): string {
  try {
    return new Intl.DateTimeFormat("en-UG", {
      dateStyle: "medium",
      timeStyle: "short",
    }).format(new Date(iso));
  } catch {
    return iso;
  }
}

export function VerdictCard({ report }: VerdictCardProps) {
  const [copied, setCopied] = useState(false);
  const theme = CARD_THEME[report.priority];

  const photos =
    report.photoDataUrls && report.photoDataUrls.length > 0
      ? report.photoDataUrls
      : report.photoDataUrl
        ? [report.photoDataUrl]
        : [];

  const hotlines = getRelevantHotlines(
    report.reporting_authority,
    `${report.subject} ${report.what_i_see} ${report.recommended_action} ${report.possible_threats.join(" ")}`
  );

  const localSummaryText = (
    report.local_language_summary ||
    report.luganda_summary ||
    ""
  ).trim();
  const localLanguageLabel =
    report.local_language && report.local_language !== "English only"
      ? report.local_language
      : report.luganda_summary
        ? "Luganda"
        : "";

  async function handleCopyAlert() {
    const authorityText = report.reporting_authority
      ? AUTHORITY_LABEL[report.reporting_authority]
      : "NEMA / UWA";
    const adminLoc = report.location_details
      ? ` (${report.location_details.region}, ${report.location_details.district}, ${report.location_details.subcounty})`
      : "";
    const message = [
      `ECOGUARD AI FIELD REPORT (${report.priority} PRIORITY)`,
      `Authority: ${authorityText}`,
      `Location: ${report.location}${adminLoc}`,
      `Subject: ${report.subject}`,
      `Observation: ${report.what_i_see}`,
      `Suspected threats: ${report.possible_threats.join(", ")}`,
      report.interim_remedies
        ? `Interim steps taken: ${report.interim_remedies}`
        : "",
    ]
      .filter(Boolean)
      .join("\n");

    try {
      await navigator.clipboard.writeText(message);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2500);
    } catch {
      // Clipboard unavailable in restricted context
    }
  }

  return (
    <article
      className={`overflow-hidden rounded-xl border bg-white ${theme.outerBorder}`}
    >
      {/* Color-coded Priority Header */}
      <div
        className={`border-b px-6 py-4 ${theme.headerBg} ${theme.headerBorder}`}
      >
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-2">
            <PriorityBadge priority={report.priority} size="md" />
            <AuthorityBadge authority={report.reporting_authority} size="md" />
            <ConfidenceBadge confidence={report.confidence} />
          </div>
          <div className="flex items-center gap-2 text-xs text-slate-600 font-mono tabular-nums">
            <MapPin
              className="h-3.5 w-3.5 text-emerald-800 shrink-0"
              aria-hidden="true"
            />
            <span>{report.location}</span>
            <span aria-hidden="true">·</span>
            <span>{formatReportDate(report.createdAt)}</span>
          </div>
        </div>

        <h2 className="mt-3 text-xl font-bold tracking-tight text-slate-900 [text-wrap:balance]">
          {report.subject}
        </h2>

        <p className="mt-1.5 flex items-center gap-1.5 text-xs text-slate-600">
          <ShieldAlert
            className="h-3.5 w-3.5 shrink-0 text-slate-500"
            aria-hidden="true"
          />
          <span>
            Early-warning suspicion for human field verification — not a confirmed emergency.
          </span>
        </p>
      </div>

      {/* Main Triage Details */}
      <div className="divide-y divide-slate-100 px-6">
        {/* Submitted Photos Gallery */}
        {photos.length > 0 && (
          <div className="py-5">
            <p className="mb-2 text-xs font-semibold tracking-wide text-slate-500">
              Submitted field photo{photos.length > 1 ? `s (${photos.length})` : ""}
            </p>
            <div
              className={`grid gap-3 ${
                photos.length === 1 ? "grid-cols-1" : "grid-cols-2"
              }`}
            >
              {photos.map((url, idx) => (
                <img
                  key={`${report.id}-photo-${idx}`}
                  src={url}
                  alt={`Field observation ${idx + 1} at ${report.location}`}
                  referrerPolicy="no-referrer"
                  className={`${
                    photos.length === 1 ? "max-h-64" : "h-44"
                  } w-full rounded-lg border border-slate-200 object-cover`}
                />
              ))}
            </div>
          </div>
        )}

        {/* Administrative Location Details */}
        {report.location_details && (
          <div className="py-5">
            <h3 className="text-xs font-semibold tracking-wide text-slate-500">
              Detected Uganda administrative area
            </h3>
            <dl className="mt-2 grid gap-3 sm:grid-cols-3">
              <div className="rounded-lg bg-slate-50 px-3.5 py-2.5">
                <dt className="text-[11px] font-medium text-slate-500">Region</dt>
                <dd className="mt-0.5 text-sm font-semibold text-slate-900">
                  {report.location_details.region}
                </dd>
              </div>
              <div className="rounded-lg bg-slate-50 px-3.5 py-2.5">
                <dt className="text-[11px] font-medium text-slate-500">
                  District
                </dt>
                <dd className="mt-0.5 text-sm font-semibold text-slate-900">
                  {report.location_details.district}
                </dd>
              </div>
              <div className="rounded-lg bg-slate-50 px-3.5 py-2.5">
                <dt className="text-[11px] font-medium text-slate-500">
                  Sub-county / Division
                </dt>
                <dd className="mt-0.5 text-sm font-semibold text-slate-900">
                  {report.location_details.subcounty}
                </dd>
              </div>
            </dl>
          </div>
        )}

        {/* Who to report to + Authority Hotlines */}
        {(report.reporting_authority || hotlines.length > 0) && (
          <div className="space-y-4 py-5">
            <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
              <div>
                <h3 className="text-xs font-semibold tracking-wide text-slate-500">
                  Who to report to &amp; official hotlines
                </h3>
                {report.reporting_authority && (
                  <p className="mt-1 text-sm font-bold text-slate-900">
                    {AUTHORITY_LABEL[report.reporting_authority]}
                  </p>
                )}
                {report.authority_reason && (
                  <p className="mt-1 text-sm text-slate-600">
                    {report.authority_reason}
                  </p>
                )}
              </div>
              <button
                type="button"
                onClick={handleCopyAlert}
                className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-semibold text-slate-800 transition-colors hover:border-emerald-300 hover:bg-emerald-50 hover:text-emerald-950 whitespace-nowrap shrink-0"
              >
                {copied ? (
                  <>
                    <Check
                      className="h-3.5 w-3.5 text-emerald-700"
                      aria-hidden="true"
                    />
                    Copied report summary
                  </>
                ) : (
                  <>
                    <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                    Copy alert for{" "}
                    {report.reporting_authority === "BOTH"
                      ? "UWA / NEMA"
                      : report.reporting_authority || "Authority"}
                  </>
                )}
              </button>
            </div>

            <div
              className={`grid gap-3 ${
                hotlines.length > 1 ? "sm:grid-cols-2" : "grid-cols-1"
              }`}
            >
              {hotlines.map((auth) => (
                <div
                  key={auth.key}
                  className="rounded-lg border border-emerald-200/80 bg-emerald-50/40 p-3.5"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <p className="text-xs font-bold text-emerald-950">
                      {auth.name}
                    </p>
                    <a
                      href={auth.tollFreeHref}
                      className="inline-flex items-center gap-1.5 rounded-md bg-emerald-800 px-2.5 py-1 font-mono text-xs font-semibold text-white transition-colors hover:bg-emerald-900 whitespace-nowrap"
                    >
                      <Phone className="h-3 w-3 shrink-0" aria-hidden="true" />
                      Toll-Free: {auth.tollFree}
                    </a>
                  </div>
                  <div className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-slate-600 font-mono">
                    <span>Tel: {auth.secondaryPhones.join(" / ")}</span>
                    {auth.whatsapp && <span>WhatsApp: {auth.whatsapp}</span>}
                    <a
                      href={`mailto:${auth.email}`}
                      className="inline-flex items-center gap-1 font-sans text-emerald-800 hover:underline"
                    >
                      <Mail className="h-3 w-3 shrink-0" aria-hidden="true" />
                      {auth.email}
                    </a>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Interim Remedies While Waiting */}
        {report.interim_remedies && (
          <div className="py-5">
            <h3 className="flex items-center gap-1.5 text-xs font-semibold tracking-wide text-amber-900">
              <LifeBuoy className="h-4 w-4 text-amber-700" aria-hidden="true" />
              What to do right now while waiting for response
            </h3>
            <p className="mt-2 rounded-lg border border-amber-200 bg-amber-50/70 px-4 py-3 text-[15px] leading-relaxed text-amber-950">
              {report.interim_remedies}
            </p>
          </div>
        )}

        <div className="py-5">
          <h3 className="text-xs font-semibold tracking-wide text-slate-500">
            What I see
          </h3>
          <p className="mt-1.5 text-[15px] leading-relaxed text-slate-800">
            {report.what_i_see}
          </p>
        </div>

        <div className="py-5">
          <h3 className="text-xs font-semibold tracking-wide text-slate-500">
            Possible threats
          </h3>
          {report.possible_threats.length > 0 ? (
            <ul className="mt-2 space-y-1.5 text-[15px] text-slate-800">
              {report.possible_threats.map((threat, idx) => (
                <li key={`${threat}-${idx}`} className="flex items-start gap-2.5">
                  <span
                    className="mt-2 h-1.5 w-1.5 rounded-full bg-emerald-700 shrink-0"
                    aria-hidden="true"
                  />
                  <span>{threat}</span>
                </li>
              ))}
            </ul>
          ) : (
            <p className="mt-1.5 text-sm text-slate-600">
              No specific environmental threat identified.
            </p>
          )}
        </div>

        {report.pattern_analysis && (
          <div className="py-5">
            <h3 className="text-xs font-semibold tracking-wide text-slate-500">
              Pattern analysis
            </h3>
            <p className="mt-1.5 text-[15px] leading-relaxed text-slate-800">
              {report.pattern_analysis}
            </p>
          </div>
        )}

        <div className="grid gap-6 py-5 sm:grid-cols-2">
          <div>
            <h3 className="text-xs font-semibold tracking-wide text-slate-500">
              Why it matters
            </h3>
            <p className="mt-1.5 text-[15px] leading-relaxed text-slate-800">
              {report.why_it_matters}
            </p>
          </div>

          <div>
            <h3 className="text-xs font-semibold tracking-wide text-slate-500">
              Recommended follow-up
            </h3>
            <p className="mt-1.5 text-[15px] leading-relaxed text-slate-800">
              {report.recommended_action}
            </p>
          </div>
        </div>

        {localSummaryText && localLanguageLabel && (
          <div className="py-5">
            <h3 className="text-xs font-semibold tracking-wide text-emerald-800">
              Summary in {localLanguageLabel}
            </h3>
            <p className="mt-1.5 rounded-lg bg-emerald-50/70 px-4 py-3 text-[15px] leading-relaxed text-emerald-950">
              {localSummaryText}
            </p>
          </div>
        )}
      </div>
    </article>
  );
}
