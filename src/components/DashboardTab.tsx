import { useMemo, useState } from "react";
import {
  ChevronDown,
  ChevronUp,
  Database,
  MapPin,
  Search,
  Trash2,
} from "lucide-react";
import { EnvironmentalReport, PriorityLevel } from "../types";
import { ConfidenceBadge, PriorityBadge, AuthorityBadge } from "./PriorityBadge";
import { VerdictCard, formatReportDate } from "./VerdictCard";

interface DashboardTabProps {
  reports: EnvironmentalReport[];
  onLoadDemoData: () => void;
  onClearReports: () => void;
  onGoToReport: () => void;
}

export function DashboardTab({
  reports,
  onLoadDemoData,
  onClearReports,
  onGoToReport,
}: DashboardTabProps) {
  const [searchQuery, setSearchQuery] = useState("");
  const [priorityFilter, setPriorityFilter] = useState<"ALL" | PriorityLevel>("ALL");
  const [locationFilter, setLocationFilter] = useState<string>("ALL");
  const [expandedId, setExpandedId] = useState<string | null>(null);

  const distinctLocations = useMemo(() => {
    const map = new Map<string, string>();
    for (const r of reports) {
      const normalized = r.location.trim().toLowerCase();
      if (normalized && !map.has(normalized)) {
        map.set(normalized, r.location.trim());
      }
    }
    return Array.from(map.values()).sort((a, b) => a.localeCompare(b));
  }, [reports]);

  const highPriorityCount = useMemo(
    () => reports.filter((r) => r.priority === "HIGH").length,
    [reports]
  );

  const filteredReports = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return reports.filter((r) => {
      if (priorityFilter !== "ALL" && r.priority !== priorityFilter) {
        return false;
      }
      if (
        locationFilter !== "ALL" &&
        r.location.trim().toLowerCase() !== locationFilter.toLowerCase()
      ) {
        return false;
      }
      if (!q) return true;
      return (
        r.subject.toLowerCase().includes(q) ||
        r.location.toLowerCase().includes(q) ||
        (r.location_details?.region || "").toLowerCase().includes(q) ||
        (r.location_details?.district || "").toLowerCase().includes(q) ||
        (r.location_details?.subcounty || "").toLowerCase().includes(q) ||
        r.what_i_see.toLowerCase().includes(q) ||
        r.possible_threats.some((t) => t.toLowerCase().includes(q))
      );
    });
  }, [reports, searchQuery, priorityFilter, locationFilter]);

  return (
    <div className="space-y-6">
      {/* Counter Stats */}
      <section aria-label="Report summary statistics" className="grid gap-4 sm:grid-cols-3">
        <div className="rounded-xl border border-emerald-950/10 bg-white p-5">
          <p className="text-xs font-medium text-slate-500">Total reports</p>
          <p className="mt-2 font-mono text-3xl font-bold text-slate-900 tabular-nums">
            {reports.length}
          </p>
          <p className="mt-1 text-xs text-slate-600">
            Stored locally across all field checks
          </p>
        </div>

        <div className="rounded-xl border border-red-200 bg-white p-5">
          <p className="text-xs font-medium text-red-700">HIGH priority</p>
          <p className="mt-2 font-mono text-3xl font-bold text-red-700 tabular-nums">
            {highPriorityCount}
          </p>
          <p className="mt-1 text-xs text-slate-600">
            Suspected issues needing urgent verification
          </p>
        </div>

        <div className="rounded-xl border border-emerald-950/10 bg-white p-5">
          <p className="text-xs font-medium text-slate-500">Distinct areas</p>
          <p className="mt-2 font-mono text-3xl font-bold text-emerald-900 tabular-nums">
            {distinctLocations.length}
          </p>
          <p className="mt-1 text-xs text-slate-600">
            Active monitoring locations in Uganda
          </p>
        </div>
      </section>

      {/* Filter & Actions Bar */}
      <section className="rounded-xl border border-emerald-950/10 bg-white p-4">
        <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
          <div className="flex flex-1 flex-col gap-3 sm:flex-row sm:items-center">
            <div className="relative flex-1 sm:max-w-xs">
              <Search
                className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400"
                aria-hidden="true"
              />
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search threats, subjects, areas..."
                aria-label="Search reports"
                className="w-full rounded-lg border border-slate-200 bg-white py-2 pl-9 pr-3 text-sm text-slate-900 placeholder:text-slate-400 focus:border-emerald-700 focus:outline-none focus:ring-2 focus:ring-emerald-700/20"
              />
            </div>

            <div
              role="group"
              aria-label="Filter by priority"
              className="inline-flex items-center gap-1 rounded-lg bg-slate-100 p-1"
            >
              {(["ALL", "HIGH", "MEDIUM", "LOW"] as const).map((level) => (
                <button
                  key={level}
                  type="button"
                  onClick={() => setPriorityFilter(level)}
                  className={`rounded-md px-3 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
                    priorityFilter === level
                      ? "bg-white text-slate-900 shadow-xs"
                      : "text-slate-600 hover:text-slate-900"
                  }`}
                >
                  {level === "ALL" ? "All" : level}
                </button>
              ))}
            </div>

            {distinctLocations.length > 0 && (
              <select
                value={locationFilter}
                onChange={(e) => setLocationFilter(e.target.value)}
                aria-label="Filter by area"
                className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs font-medium text-slate-700 focus:border-emerald-700 focus:outline-none"
              >
                <option value="ALL">All areas ({distinctLocations.length})</option>
                {distinctLocations.map((loc) => (
                  <option key={loc} value={loc}>
                    {loc}
                  </option>
                ))}
              </select>
            )}
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={onLoadDemoData}
              className="inline-flex items-center gap-1.5 rounded-lg border border-emerald-700/30 bg-emerald-50 px-3.5 py-2 text-xs font-semibold text-emerald-900 transition-colors hover:bg-emerald-100 whitespace-nowrap shrink-0"
            >
              <Database className="h-3.5 w-3.5" aria-hidden="true" />
              Load demo data
            </button>
            {reports.length > 0 && (
              <button
                type="button"
                onClick={onClearReports}
                className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs font-medium text-slate-600 transition-colors hover:border-red-200 hover:bg-red-50 hover:text-red-700 whitespace-nowrap shrink-0"
              >
                <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                Clear all
              </button>
            )}
          </div>
        </div>
      </section>

      {/* Report List */}
      {reports.length === 0 ? (
        <section className="rounded-xl border border-emerald-950/10 bg-white p-10 text-center">
          <h2 className="text-lg font-bold text-slate-900">
            No field reports recorded yet
          </h2>
          <p className="mx-auto mt-2 max-w-md text-sm text-slate-600">
            Submit a new observation from the Report tab or load 10 realistic Ugandan environmental reports to explore the dashboard.
          </p>
          <div className="mt-5 flex flex-wrap items-center justify-center gap-3">
            <button
              type="button"
              onClick={onLoadDemoData}
              className="inline-flex items-center gap-2 rounded-lg bg-emerald-800 px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-emerald-900"
            >
              <Database className="h-4 w-4" aria-hidden="true" />
              Load demo data
            </button>
            <button
              type="button"
              onClick={onGoToReport}
              className="inline-flex items-center rounded-lg border border-slate-300 bg-white px-4 py-2.5 text-sm font-semibold text-slate-800 transition-colors hover:bg-slate-50"
            >
              Submit first report
            </button>
          </div>
        </section>
      ) : filteredReports.length === 0 ? (
        <section className="rounded-xl border border-emerald-950/10 bg-white p-8 text-center">
          <p className="text-sm font-medium text-slate-700">
            No reports match your current filters.
          </p>
          <button
            type="button"
            onClick={() => {
              setSearchQuery("");
              setPriorityFilter("ALL");
              setLocationFilter("ALL");
            }}
            className="mt-3 text-xs font-semibold text-emerald-800 hover:underline"
          >
            Reset filters
          </button>
        </section>
      ) : (
        <section aria-label="Community environmental reports" className="space-y-3">
          {filteredReports.map((report) => {
            const isExpanded = expandedId === report.id;
            const photoList =
              report.photoDataUrls && report.photoDataUrls.length > 0
                ? report.photoDataUrls
                : report.photoDataUrl
                  ? [report.photoDataUrl]
                  : [];
            return (
              <div
                key={report.id}
                className="overflow-hidden rounded-xl border border-emerald-950/10 bg-white transition-colors hover:border-emerald-800/30"
              >
                <div className="flex flex-col gap-4 p-5 sm:flex-row sm:items-start sm:justify-between">
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <PriorityBadge priority={report.priority} />
                      <AuthorityBadge authority={report.reporting_authority} />
                      <ConfidenceBadge confidence={report.confidence} />
                      <span className="inline-flex items-center gap-1 text-xs text-slate-500 font-mono tabular-nums">
                        <MapPin className="h-3.5 w-3.5 text-emerald-700 shrink-0" aria-hidden="true" />
                        <span>{report.location}</span>
                        <span aria-hidden="true">·</span>
                        <span>{formatReportDate(report.createdAt)}</span>
                      </span>
                    </div>

                    {report.location_details && (
                      <p className="mt-1.5 text-xs text-slate-500">
                        {report.location_details.region} ·{" "}
                        {report.location_details.district} ·{" "}
                        {report.location_details.subcounty}
                      </p>
                    )}

                    <h3 className="mt-2 text-base font-bold text-slate-900">
                      {report.subject}
                    </h3>

                    <p className="mt-1 line-clamp-2 text-sm text-slate-600">
                      {report.what_i_see}
                    </p>

                    {report.possible_threats.length > 0 && (
                      <p className="mt-2 text-xs text-slate-500">
                        <span className="font-semibold text-slate-700">
                          Suspected:
                        </span>{" "}
                        {report.possible_threats.join(" · ")}
                      </p>
                    )}
                  </div>

                  <div className="flex items-center gap-3 shrink-0">
                    {photoList.length > 0 && (
                      <div className="relative">
                        <img
                          src={photoList[0]}
                          alt={`Thumbnail for ${report.subject}`}
                          referrerPolicy="no-referrer"
                          className="h-16 w-20 rounded-lg border border-slate-200 object-cover"
                        />
                        {photoList.length > 1 && (
                          <span className="absolute bottom-1 right-1 rounded bg-slate-900/80 px-1.5 py-0.5 font-mono text-[10px] font-semibold text-white">
                            +{photoList.length - 1}
                          </span>
                        )}
                      </div>
                    )}
                    <button
                      type="button"
                      onClick={() =>
                        setExpandedId(isExpanded ? null : report.id)
                      }
                      aria-expanded={isExpanded}
                      className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-semibold text-slate-800 transition-colors hover:border-emerald-300 hover:bg-emerald-50 hover:text-emerald-900 whitespace-nowrap shrink-0"
                    >
                      {isExpanded ? (
                        <>
                          Hide verdict
                          <ChevronUp className="h-3.5 w-3.5" aria-hidden="true" />
                        </>
                      ) : (
                        <>
                          View verdict
                          <ChevronDown className="h-3.5 w-3.5" aria-hidden="true" />
                        </>
                      )}
                    </button>
                  </div>
                </div>

                {isExpanded && (
                  <div className="border-t border-slate-100 bg-slate-50/60 p-5">
                    <VerdictCard report={report} />
                  </div>
                )}
              </div>
            );
          })}
        </section>
      )}
    </div>
  );
}
