import React, { useRef, useState } from "react";
import {
  Camera,
  Globe,
  ImagePlus,
  Loader2,
  MapPin,
  Phone,
  Plus,
  Send,
  Sparkles,
  X,
} from "lucide-react";
import { UGANDA_AUTHORITY_HOTLINES } from "../data/authorityHotlines";
import {
  AssessmentResult,
  EnvironmentalReport,
  UGANDAN_LANGUAGES,
  UgandanLanguage,
} from "../types";
import { compressImageToDataUrl } from "../utils/storage";
import { VerdictCard } from "./VerdictCard";

interface ReportTabProps {
  reports: EnvironmentalReport[];
  latestReport: EnvironmentalReport | null;
  language: UgandanLanguage;
  onLanguageChange: (language: UgandanLanguage) => void;
  onReportCreated: (report: EnvironmentalReport) => void;
  onLoadDemoData: () => void;
}

interface PendingPhoto {
  id: string;
  dataUrl: string;
  base64: string;
  mimeType: string;
  name: string;
}

const MAX_PHOTOS = 5;

const SUGGESTED_LOCATIONS = [
  "Mabira Forest Edge, Buikwe",
  "Lutembe Bay Wetland, Wakiso",
  "River Rwizi Catchment, Mbarara",
  "Queen Elizabeth Buffer, Kasese",
];

const QUICK_TOPIC_HINTS = [
  "Strange plant or weed",
  "Dirty or foamy water",
  "Sick or dying bird / animal",
  "Tree cutting or fire",
  "Crop pests or leaves eaten",
  "Healthy field or wetland",
];

export function ReportTab({
  reports,
  latestReport,
  language,
  onLanguageChange,
  onReportCreated,
  onLoadDemoData,
}: ReportTabProps) {
  const [location, setLocation] = useState("");
  const [description, setDescription] = useState("");
  const [selectedHint, setSelectedHint] = useState<string>("");
  const [photos, setPhotos] = useState<PendingPhoto[]>([]);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fileInputRef = useRef<HTMLInputElement>(null);
  const cameraInputRef = useRef<HTMLInputElement>(null);

  async function handleFilesSelect(fileList: FileList | null) {
    if (!fileList || fileList.length === 0) return;
    setError(null);

    const remainingSlots = MAX_PHOTOS - photos.length;
    if (remainingSlots <= 0) {
      setError(`You can attach up to ${MAX_PHOTOS} photos per report.`);
      return;
    }

    const incoming = Array.from(fileList).slice(0, remainingSlots);
    const invalid = incoming.find((f) => !f.type.startsWith("image/"));
    if (invalid) {
      setError("Please choose image files only (JPG, PNG, or WebP).");
      return;
    }

    try {
      const processed = await Promise.all(
        incoming.map(async (file, index) => {
          const compressed = await compressImageToDataUrl(file, 800, 0.72);
          return {
            id: `${Date.now()}-${index}-${Math.random().toString(36).slice(2, 7)}`,
            dataUrl: compressed.dataUrl,
            base64: compressed.base64,
            mimeType: compressed.mimeType,
            name: file.name,
          };
        })
      );

      setPhotos((prev) => [...prev, ...processed].slice(0, MAX_PHOTOS));
      if (fileList.length > remainingSlots) {
        setError(
          `Added ${processed.length} photo(s). Maximum is ${MAX_PHOTOS} photos per report.`
        );
      }
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Unable to read selected photo(s)."
      );
    } finally {
      if (fileInputRef.current) fileInputRef.current.value = "";
      if (cameraInputRef.current) cameraInputRef.current.value = "";
    }
  }

  function removePhoto(id: string) {
    setPhotos((prev) => prev.filter((p) => p.id !== id));
  }

  function clearAllPhotos() {
    setPhotos([]);
    if (fileInputRef.current) fileInputRef.current.value = "";
    if (cameraInputRef.current) cameraInputRef.current.value = "";
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);

    const trimmedLocation = location.trim();
    const trimmedDescription = description.trim();
    const combinedNote = [selectedHint, trimmedDescription]
      .filter(Boolean)
      .join(" — ");

    if (!trimmedLocation) {
      setError(
        "Please tap a location below or type your village, wetland, or forest area."
      );
      return;
    }

    if (!combinedNote && photos.length === 0) {
      setError(
        "Please take or upload at least one photo, tap a quick topic, or write a short note."
      );
      return;
    }

    setIsAnalyzing(true);
    try {
      const response = await fetch("/api/analyze", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          location: trimmedLocation,
          description: combinedNote,
          images: photos.map((p) => ({
            base64: p.base64,
            mimeType: p.mimeType,
          })),
          language,
          recentReports: reports.slice(0, 15).map((r) => ({
            location: r.location,
            subject: r.subject,
            possible_threats: r.possible_threats,
            priority: r.priority,
            createdAt: r.createdAt,
          })),
        }),
      });

      const data = (await response.json()) as AssessmentResult & { error?: string };

      if (!response.ok) {
        throw new Error(data.error || "Analysis request failed.");
      }

      const photoUrls = photos.map((p) => p.dataUrl);

      const created: EnvironmentalReport = {
        id:
          typeof crypto !== "undefined" && crypto.randomUUID
            ? crypto.randomUUID()
            : `rep-${Date.now()}`,
        location: trimmedLocation,
        location_details: data.location_details,
        description: combinedNote || data.what_i_see,
        photoDataUrl: photoUrls[0],
        photoDataUrls: photoUrls.length > 0 ? photoUrls : undefined,
        createdAt: new Date().toISOString(),
        subject: data.subject,
        what_i_see: data.what_i_see,
        possible_threats: Array.isArray(data.possible_threats)
          ? data.possible_threats
          : [],
        pattern_analysis: data.pattern_analysis,
        confidence: data.confidence,
        priority: data.priority,
        reporting_authority: data.reporting_authority,
        authority_reason: data.authority_reason,
        why_it_matters: data.why_it_matters,
        recommended_action: data.recommended_action,
        interim_remedies: data.interim_remedies,
        local_language: data.local_language || language,
        local_language_summary: data.local_language_summary || "",
      };

      onReportCreated(created);
      setDescription("");
      setSelectedHint("");
      clearAllPhotos();
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Something went wrong while analyzing your report."
      );
    } finally {
      setIsAnalyzing(false);
    }
  }

  return (
    <div className="grid gap-8 lg:grid-cols-12 lg:items-start">
      {/* Photo-First Submission Form */}
      <section className="rounded-xl border border-emerald-950/10 bg-white p-6 lg:col-span-5">
        <div className="border-b border-slate-100 pb-4">
          <h1 className="text-xl font-bold tracking-tight text-slate-900 [text-wrap:balance]">
            Report With Photos or Note
          </h1>
          <p className="mt-1 text-sm text-slate-600">
            Add one or more photos (close-up and wide view). AI describes them, finds your Region/District/Sub-county, and connects you to UWA or NEMA.
          </p>
        </div>

        <form onSubmit={handleSubmit} className="mt-5 space-y-5">
          {/* Step 1: Multiple Photos Capture / Upload */}
          <div>
            <div className="flex items-center justify-between">
              <span className="block text-sm font-semibold text-slate-900">
                1. Field photos (up to {MAX_PHOTOS})
              </span>
              {photos.length > 0 && (
                <div className="flex items-center gap-3">
                  <span className="font-mono text-xs text-slate-500 tabular-nums">
                    {photos.length}/{MAX_PHOTOS}
                  </span>
                  <button
                    type="button"
                    onClick={clearAllPhotos}
                    disabled={isAnalyzing}
                    className="inline-flex items-center gap-1 text-xs font-medium text-red-700 hover:text-red-800"
                  >
                    <X className="h-3.5 w-3.5" aria-hidden="true" />
                    Clear all
                  </button>
                </div>
              )}
            </div>

            {photos.length > 0 && (
              <div className="mt-2 grid grid-cols-2 gap-2.5 sm:grid-cols-3">
                {photos.map((photo, idx) => (
                  <div
                    key={photo.id}
                    className="group relative overflow-hidden rounded-lg border border-emerald-200 bg-slate-50"
                  >
                    <img
                      src={photo.dataUrl}
                      alt={`Field upload ${idx + 1}: ${photo.name}`}
                      referrerPolicy="no-referrer"
                      className="h-24 w-full object-cover"
                    />
                    <button
                      type="button"
                      onClick={() => removePhoto(photo.id)}
                      disabled={isAnalyzing}
                      aria-label={`Remove photo ${idx + 1}`}
                      className="absolute right-1.5 top-1.5 inline-flex h-6 w-6 items-center justify-center rounded-md bg-slate-900/75 text-white transition-colors hover:bg-red-700"
                    >
                      <X className="h-3.5 w-3.5" aria-hidden="true" />
                    </button>
                  </div>
                ))}

                {photos.length < MAX_PHOTOS && (
                  <label
                    htmlFor="photo-upload"
                    className="flex h-24 cursor-pointer flex-col items-center justify-center rounded-lg border border-dashed border-emerald-700/40 bg-emerald-50/40 px-2 text-center text-xs font-semibold text-emerald-900 transition-colors hover:bg-emerald-50"
                  >
                    <Plus className="h-4 w-4" aria-hidden="true" />
                    <span className="mt-1">Add more</span>
                  </label>
                )}
              </div>
            )}

            <div className="mt-2 rounded-lg border border-dashed border-emerald-700/35 bg-emerald-50/40 p-3.5">
              <div className="grid grid-cols-2 gap-2.5">
                <label
                  htmlFor="camera-capture"
                  className={`flex min-h-[44px] cursor-pointer items-center justify-center gap-2 rounded-lg bg-emerald-800 px-3 py-2.5 text-xs font-semibold text-white transition-colors hover:bg-emerald-900 ${
                    photos.length >= MAX_PHOTOS ? "pointer-events-none opacity-50" : ""
                  }`}
                >
                  <Camera className="h-4 w-4 shrink-0" aria-hidden="true" />
                  Take Photo
                </label>
                <label
                  htmlFor="photo-upload"
                  className={`flex min-h-[44px] cursor-pointer items-center justify-center gap-2 rounded-lg border border-emerald-800/25 bg-white px-3 py-2.5 text-xs font-semibold text-emerald-950 transition-colors hover:bg-emerald-50 ${
                    photos.length >= MAX_PHOTOS ? "pointer-events-none opacity-50" : ""
                  }`}
                >
                  <ImagePlus className="h-4 w-4 shrink-0" aria-hidden="true" />
                  Choose Pictures
                </label>
              </div>
              <p className="mt-2 text-center text-xs text-slate-600">
                Add close-up and wider habitat photos—AI writes the full description for you.
              </p>
            </div>

            <input
              ref={cameraInputRef}
              id="camera-capture"
              type="file"
              accept="image/*"
              capture="environment"
              disabled={isAnalyzing || photos.length >= MAX_PHOTOS}
              onChange={(e) => handleFilesSelect(e.target.files)}
              className="sr-only"
            />
            <input
              ref={fileInputRef}
              id="photo-upload"
              type="file"
              accept="image/*"
              multiple
              disabled={isAnalyzing || photos.length >= MAX_PHOTOS}
              onChange={(e) => handleFilesSelect(e.target.files)}
              className="sr-only"
            />
          </div>

          {/* Step 2: Location */}
          <div>
            <label
              htmlFor="location-input"
              className="block text-sm font-semibold text-slate-900"
            >
              2. Where are you? (Village, landmark, or area)
            </label>
            <div className="relative mt-1.5">
              <MapPin
                className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-emerald-700"
                aria-hidden="true"
              />
              <input
                id="location-input"
                type="text"
                value={location}
                onChange={(e) => setLocation(e.target.value)}
                placeholder="e.g. Najjembe, Katete Mbarara, or Pakwach"
                disabled={isAnalyzing}
                className="w-full rounded-lg border border-slate-300 bg-white py-2.5 pl-9 pr-3 text-sm text-slate-900 placeholder:text-slate-400 focus:border-emerald-700 focus:outline-none focus:ring-2 focus:ring-emerald-700/20 disabled:bg-slate-50"
              />
            </div>
            <p className="mt-1 text-xs text-slate-500">
              AI will automatically identify your Ugandan Region, District, and Sub-county.
            </p>
            <div className="mt-2 flex flex-wrap gap-1.5">
              {SUGGESTED_LOCATIONS.map((preset) => (
                <button
                  key={preset}
                  type="button"
                  onClick={() => setLocation(preset)}
                  disabled={isAnalyzing}
                  className={`rounded-md border px-2.5 py-1.5 text-xs font-medium transition-colors whitespace-nowrap ${
                    location === preset
                      ? "border-emerald-800 bg-emerald-800 text-white"
                      : "border-slate-200 bg-slate-50 text-slate-700 hover:border-emerald-300 hover:bg-emerald-50 hover:text-emerald-900"
                  }`}
                >
                  {preset}
                </button>
              ))}
            </div>
          </div>

          {/* Step 3: Local Language Choice */}
          <div>
            <label
              htmlFor="language-select"
              className="block text-sm font-semibold text-slate-900"
            >
              3. Local summary language (optional)
            </label>
            <div className="relative mt-1.5">
              <Globe
                className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-emerald-700"
                aria-hidden="true"
              />
              <select
                id="language-select"
                value={language}
                onChange={(e) =>
                  onLanguageChange(e.target.value as UgandanLanguage)
                }
                disabled={isAnalyzing}
                className="w-full rounded-lg border border-slate-300 bg-white py-2.5 pl-9 pr-3 text-sm text-slate-900 focus:border-emerald-700 focus:outline-none focus:ring-2 focus:ring-emerald-700/20 disabled:bg-slate-50"
              >
                {UGANDAN_LANGUAGES.map((lang) => (
                  <option key={lang} value={lang}>
                    {lang === "English only"
                      ? "English only (no local translation)"
                      : `Translate summary into ${lang}`}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Step 4: Optional Tap-to-Select Topic & Optional Notes */}
          <div>
            <span className="block text-sm font-semibold text-slate-900">
              4. Extra details (optional{photos.length > 0 ? " — photos are enough" : ""})
            </span>
            <div className="mt-2 flex flex-wrap gap-1.5">
              {QUICK_TOPIC_HINTS.map((hint) => {
                const active = selectedHint === hint;
                return (
                  <button
                    key={hint}
                    type="button"
                    onClick={() => setSelectedHint(active ? "" : hint)}
                    disabled={isAnalyzing}
                    className={`rounded-md border px-2.5 py-1.5 text-xs font-medium transition-colors ${
                      active
                        ? "border-emerald-800 bg-emerald-100 text-emerald-950"
                        : "border-slate-200 bg-white text-slate-700 hover:border-emerald-300 hover:bg-emerald-50"
                    }`}
                  >
                    {hint}
                  </button>
                );
              })}
            </div>

            <textarea
              id="description-input"
              rows={3}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              aria-label="Optional written observation"
              placeholder={
                photos.length > 0
                  ? "Optional: add smell, animal symptoms, or anything not visible in your photos..."
                  : "Optional if you add photos—otherwise describe what you see..."
              }
              disabled={isAnalyzing}
              className="mt-2.5 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm leading-relaxed text-slate-900 placeholder:text-slate-400 focus:border-emerald-700 focus:outline-none focus:ring-2 focus:ring-emerald-700/20 disabled:bg-slate-50"
            />
          </div>

          {error && (
            <div
              role="alert"
              className="rounded-lg border border-red-200 bg-red-50 px-3.5 py-2.5 text-sm text-red-800"
            >
              {error}
            </div>
          )}

          <button
            type="submit"
            disabled={isAnalyzing}
            className="inline-flex min-h-[44px] w-full items-center justify-center gap-2 rounded-lg bg-emerald-800 px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-emerald-900 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-800 disabled:cursor-not-allowed disabled:opacity-70"
          >
            {isAnalyzing ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                Analyzing {photos.length > 1 ? `${photos.length} photos` : "report"}...
              </>
            ) : (
              <>
                <Send className="h-4 w-4" aria-hidden="true" />
                {photos.length > 0
                  ? `Analyze ${photos.length} Photo${photos.length > 1 ? "s" : ""} & Report`
                  : "Analyze Report"}
              </>
            )}
          </button>
        </form>
      </section>

      {/* Verdict & Hotlines Panel */}
      <section className="space-y-6 lg:col-span-7">
        {isAnalyzing ? (
          <div className="flex min-h-[420px] flex-col items-center justify-center rounded-xl border border-emerald-950/10 bg-white p-8 text-center">
            <Loader2
              className="h-9 w-9 animate-spin text-emerald-700"
              aria-hidden="true"
            />
            <h2 className="mt-4 text-lg font-semibold text-slate-900">
              Analyzing photos, location details &amp; safety steps
            </h2>
            <p className="mt-1.5 max-w-md text-sm text-slate-600">
              Examining your photo(s), resolving Region, District, and Sub-county, routing to UWA or NEMA, and preparing interim remedies while waiting.
            </p>
          </div>
        ) : latestReport ? (
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <h2 className="text-sm font-semibold text-slate-700">
                Latest Field Assessment
              </h2>
              <span className="text-xs text-slate-500">
                Saved to local browser log
              </span>
            </div>
            <VerdictCard report={latestReport} />
          </div>
        ) : (
          <div className="space-y-6">
            <div className="rounded-xl border border-emerald-950/10 bg-white p-8">
              <div className="inline-flex h-10 w-10 items-center justify-center rounded-lg bg-emerald-50 text-emerald-800">
                <Sparkles className="h-5 w-5" aria-hidden="true" />
              </div>
              <h2 className="mt-4 text-xl font-bold tracking-tight text-slate-900 [text-wrap:balance]">
                Multi-photo triage with UWA &amp; NEMA hotlines
              </h2>
              <p className="mt-2 max-w-xl text-[15px] leading-relaxed text-slate-600">
                Upload up to {MAX_PHOTOS} photos from different angles (for example, a close-up of a plant or sick bird plus the surrounding water or forest). ECOGUARD AI identifies your Region, District, and Sub-county, explains safe steps while waiting, and connects you to the right authority.
              </p>

              <div className="mt-6 grid gap-4 border-t border-slate-100 pt-6 sm:grid-cols-2">
                <div>
                  <h3 className="text-sm font-semibold text-slate-900">
                    What you receive
                  </h3>
                  <ul className="mt-2 space-y-1.5 text-sm text-slate-600">
                    <li>Full visual description across all attached photos</li>
                    <li>Region, District &amp; Sub-county breakdown</li>
                    <li>Safe interim remedies while waiting for help</li>
                    <li>Direct toll-free hotlines for UWA, NEMA, and NFA</li>
                  </ul>
                </div>
                <div>
                  <h3 className="text-sm font-semibold text-slate-900">
                    Explore sample field logs
                  </h3>
                  <p className="mt-2 text-sm text-slate-600">
                    Load 10 Ugandan sample reports across Mabira, Lutembe Bay, and River Rwizi to inspect routing, location details, and interim care steps.
                  </p>
                  <button
                    type="button"
                    onClick={onLoadDemoData}
                    className="mt-3 inline-flex items-center rounded-lg border border-emerald-700/30 bg-emerald-50 px-3.5 py-2 text-xs font-semibold text-emerald-900 transition-colors hover:bg-emerald-100"
                  >
                    Load demo data (10 reports)
                  </button>
                </div>
              </div>
            </div>

            {/* Emergency Authority Hotlines Directory */}
            <div className="rounded-xl border border-emerald-950/10 bg-white p-6">
              <h3 className="text-sm font-bold text-slate-900">
                Uganda Authority Toll-Free Hotlines
              </h3>
              <p className="mt-1 text-xs text-slate-600">
                Call directly if an animal is in critical condition or pollution requires urgent inspection.
              </p>
              <div className="mt-4 grid gap-3 sm:grid-cols-3">
                {(
                  [
                    UGANDA_AUTHORITY_HOTLINES.UWA,
                    UGANDA_AUTHORITY_HOTLINES.NEMA,
                    UGANDA_AUTHORITY_HOTLINES.NFA,
                  ] as const
                ).map((auth) => (
                  <div
                    key={auth.key}
                    className="flex flex-col justify-between rounded-lg border border-slate-200 bg-slate-50/70 p-3.5"
                  >
                    <div>
                      <p className="text-xs font-bold text-slate-900">
                        {auth.shortName}
                      </p>
                      <p className="mt-1 text-xs leading-snug text-slate-600">
                        {auth.scope}
                      </p>
                    </div>
                    <div className="mt-3 space-y-1">
                      <a
                        href={auth.tollFreeHref}
                        className="inline-flex w-full items-center justify-center gap-1.5 rounded-md bg-emerald-800 px-2.5 py-1.5 font-mono text-xs font-semibold text-white transition-colors hover:bg-emerald-900"
                      >
                        <Phone className="h-3 w-3 shrink-0" aria-hidden="true" />
                        {auth.tollFree}
                      </a>
                      <p className="text-center font-mono text-[11px] text-slate-500">
                        {auth.secondaryPhones[0]}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}
      </section>
    </div>
  );
}
