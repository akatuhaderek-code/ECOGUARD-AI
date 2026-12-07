import { useEffect, useState } from "react";
import { Leaf } from "lucide-react";
import { DEMO_REPORTS } from "./data/demoReports";
import { EnvironmentalReport, InsightsResult, UgandanLanguage } from "./types";
import {
  loadInsightsFromStorage,
  loadLanguageFromStorage,
  loadReportsFromStorage,
  saveInsightsToStorage,
  saveLanguageToStorage,
  saveReportsToStorage,
} from "./utils/storage";
import { WelcomeGuide } from "./components/WelcomeGuide";
import { ReportTab } from "./components/ReportTab";
import { DashboardTab } from "./components/DashboardTab";
import { InsightsTab } from "./components/InsightsTab";

type ActiveTab = "guide" | "report" | "dashboard" | "insights";

export default function App() {
  const [activeTab, setActiveTab] = useState<ActiveTab>("guide");
  const [reports, setReports] = useState<EnvironmentalReport[]>(() =>
    loadReportsFromStorage()
  );
  const [insights, setInsights] = useState<InsightsResult | null>(() =>
    loadInsightsFromStorage()
  );
  const [language, setLanguage] = useState<UgandanLanguage>(() =>
    loadLanguageFromStorage()
  );
  const [latestReport, setLatestReport] = useState<EnvironmentalReport | null>(
    null
  );
  const [notice, setNotice] = useState<string | null>(null);

  useEffect(() => {
    saveReportsToStorage(reports);
  }, [reports]);

  useEffect(() => {
    saveInsightsToStorage(insights);
  }, [insights]);

  useEffect(() => {
    saveLanguageToStorage(language);
  }, [language]);

  useEffect(() => {
    if (!notice) return;
    const timer = window.setTimeout(() => setNotice(null), 4000);
    return () => window.clearTimeout(timer);
  }, [notice]);

  function handleReportCreated(report: EnvironmentalReport) {
    setReports((prev) => [report, ...prev]);
    setLatestReport(report);
    setNotice(`Saved "${report.subject}" to community log.`);
  }

  function handleLoadDemoData() {
    setReports((prev) => {
      const existingIds = new Set(prev.map((r) => r.id));
      const newDemos = DEMO_REPORTS.filter((d) => !existingIds.has(d.id));
      if (newDemos.length === 0) {
        return prev;
      }
      return [...prev, ...newDemos].sort(
        (a, b) =>
          new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
      );
    });

    setNotice("Loaded 10 Ugandan community demo reports across 3 areas.");
    if (activeTab === "guide" || activeTab === "report") {
      setActiveTab("dashboard");
    }
  }

  function handleClearReports() {
    setReports([]);
    setLatestReport(null);
    setInsights(null);
    setNotice("Cleared all locally stored reports.");
  }

  function handleInsightsGenerated(result: InsightsResult) {
    setInsights(result);
  }

  return (
    <div className="flex min-h-screen flex-col bg-[#EEF4F0] text-[#0F1F17]">
      {/* 3-Zone Top Bar */}
      <header className="sticky top-0 z-20 border-b border-emerald-900/15 bg-white/95 backdrop-blur-xs">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-8 px-4 py-3.5 sm:px-6">
          {/* Zone 1: Brand Wordmark */}
          <a
            href="#top"
            onClick={(e) => {
              e.preventDefault();
              setActiveTab("guide");
            }}
            className="inline-flex items-center gap-2 text-lg font-bold tracking-tight text-[#123524] whitespace-nowrap shrink-0"
          >
            <span className="inline-flex h-8 w-8 items-center justify-center rounded-lg bg-[#14532D] text-white">
              <Leaf className="h-4 w-4" aria-hidden="true" />
            </span>
            ECOGUARD AI
          </a>

          {/* Zone 2: Primary Navigation Links */}
          <nav
            aria-label="Primary navigation"
            className="hidden sm:flex items-center gap-6"
          >
            {(
              [
                { id: "guide", label: "User Guide" },
                { id: "report", label: "Report" },
                { id: "dashboard", label: "Dashboard" },
                { id: "insights", label: "Insights" },
              ] as const
            ).map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id)}
                className={`border-b-2 py-1 text-sm font-semibold transition-colors whitespace-nowrap shrink-0 ${
                  activeTab === tab.id
                    ? "border-[#14532D] text-[#123524]"
                    : "border-transparent text-slate-600 hover:text-[#14532D]"
                }`}
              >
                {tab.label}
              </button>
            ))}
          </nav>

          {/* Zone 3: Single Primary Action */}
          <div className="shrink-0">
            {activeTab === "guide" ? (
              <button
                type="button"
                onClick={() => setActiveTab("report")}
                className="rounded-lg bg-[#14532D] px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-[#0F3D26] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#14532D] whitespace-nowrap shrink-0"
              >
                Continue
              </button>
            ) : (
              <button
                type="button"
                onClick={handleLoadDemoData}
                className="rounded-lg bg-[#14532D] px-3.5 py-2 text-xs font-semibold text-white transition-colors hover:bg-[#0F3D26] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#14532D] whitespace-nowrap shrink-0"
              >
                Load demo data
              </button>
            )}
          </div>
        </div>

        {/* Mobile Tab Navigation */}
        <nav
          aria-label="Mobile navigation"
          className="grid grid-cols-4 border-t border-emerald-900/10 bg-white sm:hidden"
        >
          {(
            [
              { id: "guide", label: "Guide" },
              { id: "report", label: "Report" },
              { id: "dashboard", label: "Dashboard" },
              { id: "insights", label: "Insights" },
            ] as const
          ).map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveTab(tab.id)}
              className={`border-b-2 py-2.5 text-center text-xs font-semibold transition-colors whitespace-nowrap ${
                activeTab === tab.id
                  ? "border-[#14532D] text-[#123524]"
                  : "border-transparent text-slate-600"
              }`}
            >
              {tab.label}
            </button>
          ))}
        </nav>
      </header>

      {/* Main Content */}
      <main id="top" className="mx-auto w-full max-w-6xl flex-1 px-4 py-8 sm:px-6">
        {notice && (
          <div
            role="status"
            className="mb-6 flex items-center justify-between gap-4 rounded-lg border border-emerald-300 bg-emerald-50 px-4 py-2.5 text-sm text-emerald-950"
          >
            <span>{notice}</span>
            <button
              type="button"
              onClick={() => setNotice(null)}
              className="text-xs font-semibold text-emerald-800 hover:underline"
            >
              Dismiss
            </button>
          </div>
        )}

        {activeTab === "guide" && (
          <WelcomeGuide
            onContinue={() => setActiveTab("report")}
            onLoadDemoAndContinue={handleLoadDemoData}
          />
        )}

        {activeTab === "report" && (
          <ReportTab
            reports={reports}
            latestReport={latestReport}
            language={language}
            onLanguageChange={setLanguage}
            onReportCreated={handleReportCreated}
            onLoadDemoData={handleLoadDemoData}
          />
        )}

        {activeTab === "dashboard" && (
          <DashboardTab
            reports={reports}
            onLoadDemoData={handleLoadDemoData}
            onClearReports={handleClearReports}
            onGoToReport={() => setActiveTab("report")}
          />
        )}

        {activeTab === "insights" && (
          <InsightsTab
            reports={reports}
            insights={insights}
            language={language}
            onLanguageChange={setLanguage}
            onInsightsGenerated={handleInsightsGenerated}
            onLoadDemoData={handleLoadDemoData}
          />
        )}
      </main>

      <footer className="border-t border-emerald-950/15 bg-[#123524] py-6 text-emerald-100/90">
        <div className="mx-auto flex max-w-6xl flex-col gap-1 px-4 text-xs sm:flex-row sm:items-center sm:justify-between sm:px-6">
          <p className="font-medium text-white">
            ECOGUARD AI · Community Environmental &amp; Wildlife Early-Warning Log for Uganda
          </p>
          <p>
            Wildlife alerts route to UWA (0800 100 960) · Environmental alerts route to NEMA (0800 144 444).
          </p>
        </div>
      </footer>
    </div>
  );
}
