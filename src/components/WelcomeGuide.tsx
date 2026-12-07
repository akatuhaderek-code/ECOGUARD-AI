import { useState } from "react";
import {
  ArrowRight,
  Camera,
  Database,
  Droplets,
  Globe,
  Leaf,
  LifeBuoy,
  PawPrint,
  PhoneCall,
  Sprout,
  Trees,
} from "lucide-react";

interface WelcomeGuideProps {
  onContinue: () => void;
  onLoadDemoAndContinue: () => void;
}

const HERO_IMAGE_PATH =
  "/src/assets/images/uganda_conservation_landscape_1796637203099.jpg";

export function WelcomeGuide({
  onContinue,
  onLoadDemoAndContinue,
}: WelcomeGuideProps) {
  const [imageError, setImageError] = useState(false);

  return (
    <div className="space-y-10">
      {/* Hero Banner */}
      <section className="overflow-hidden rounded-2xl border border-emerald-950/15 bg-[#123524] shadow-sm">
        <div className="grid lg:grid-cols-12 lg:items-stretch">
          <div className="flex flex-col justify-between bg-gradient-to-br from-[#123524] via-[#14532D] to-[#0F5C4D] p-7 text-white sm:p-10 lg:col-span-6">
            <div>
              <p className="text-xs font-semibold tracking-wide text-emerald-200">
                Uganda Community Environmental Early Warning
              </p>
              <h1 className="mt-3 text-3xl font-bold leading-tight tracking-tight text-white [text-wrap:balance] sm:text-4xl">
                Protect Uganda&apos;s Forests, Waters, and Wildlife Together
              </h1>
              <p className="mt-4 max-w-xl text-[15px] leading-relaxed text-emerald-50/95">
                ECOGUARD AI helps community members, farmers, fishers, and local scouts report environmental and wildlife concerns in plain words—or simply with photos. You do not need scientific names or long descriptions to raise an early warning.
              </p>
            </div>

            <div className="mt-8 flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={onContinue}
                className="inline-flex min-h-[44px] items-center gap-2 rounded-lg bg-white px-5 py-2.5 text-sm font-bold text-[#123524] transition-colors hover:bg-emerald-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white whitespace-nowrap"
              >
                Continue to Report
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </button>

              <button
                type="button"
                onClick={onLoadDemoAndContinue}
                className="inline-flex min-h-[44px] items-center gap-2 rounded-lg border border-emerald-200/35 bg-emerald-950/35 px-4 py-2.5 text-sm font-semibold text-emerald-50 transition-colors hover:bg-emerald-950/60 whitespace-nowrap"
              >
                <Database className="h-4 w-4" aria-hidden="true" />
                Explore Demo Reports
              </button>
            </div>
          </div>

          <div className="relative min-h-[260px] bg-gradient-to-br from-emerald-900 to-teal-900 lg:col-span-6 lg:min-h-[380px]">
            {!imageError ? (
              <img
                src={HERO_IMAGE_PATH}
                alt="Ugandan wetland papyrus reeds and tropical forest canopy in morning light"
                referrerPolicy="no-referrer"
                onError={() => setImageError(true)}
                className="h-full w-full object-cover lg:absolute lg:inset-0"
              />
            ) : (
              <div className="flex h-full w-full flex-col items-center justify-center p-8 text-center text-emerald-100">
                <Leaf className="h-12 w-12 text-emerald-300" aria-hidden="true" />
                <p className="mt-3 text-sm font-medium">
                  Ugandan Forest, Wetland &amp; Wildlife Protection
                </p>
              </div>
            )}
            <div className="pointer-events-none absolute inset-x-0 bottom-0 bg-gradient-to-t from-[#0B2217]/85 via-[#0B2217]/40 to-transparent px-6 pb-5 pt-12">
              <p className="text-xs font-medium text-emerald-50">
                Built for Mabira forest edges, Lake Victoria wetlands, River Rwizi catchments, and rural parishes across Uganda.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Step-by-Step User Guide */}
      <section aria-labelledby="guide-heading" className="space-y-4">
        <div className="flex flex-col gap-1 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <h2
              id="guide-heading"
              className="text-xl font-bold tracking-tight text-[#123524]"
            >
              How to Use ECOGUARD AI (User Guide)
            </h2>
            <p className="mt-1 text-sm text-slate-600">
              Follow these four simple steps whenever you spot something unusual—or healthy—in your area.
            </p>
          </div>
        </div>

        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <div className="rounded-xl border border-emerald-200 bg-white p-5">
            <div className="flex items-center justify-between">
              <span className="font-mono text-xs font-semibold text-emerald-800">
                01. Capture
              </span>
              <span className="inline-flex h-8 w-8 items-center justify-center rounded-lg bg-emerald-100 text-emerald-800">
                <Camera className="h-4 w-4" aria-hidden="true" />
              </span>
            </div>
            <h3 className="mt-3 text-base font-bold text-slate-900">
              Add 1 to 5 photos
            </h3>
            <p className="mt-1.5 text-sm leading-relaxed text-slate-600">
              Tap <strong>Take Photo</strong> or <strong>Choose Pictures</strong>. Add a close-up and a wider view—AI writes the full description for you.
            </p>
          </div>

          <div className="rounded-xl border border-teal-200 bg-white p-5">
            <div className="flex items-center justify-between">
              <span className="font-mono text-xs font-semibold text-teal-800">
                02. Locate
              </span>
              <span className="inline-flex h-8 w-8 items-center justify-center rounded-lg bg-teal-100 text-teal-800">
                <Globe className="h-4 w-4" aria-hidden="true" />
              </span>
            </div>
            <h3 className="mt-3 text-base font-bold text-slate-900">
              Pick place &amp; language
            </h3>
            <p className="mt-1.5 text-sm leading-relaxed text-slate-600">
              Enter your village or area to detect Region, District, and Sub-county. Choose Rukiga, Acholi, Alur, Lusoga, Luganda, or English.
            </p>
          </div>

          <div className="rounded-xl border border-amber-200 bg-white p-5">
            <div className="flex items-center justify-between">
              <span className="font-mono text-xs font-semibold text-amber-800">
                03. Protect
              </span>
              <span className="inline-flex h-8 w-8 items-center justify-center rounded-lg bg-amber-100 text-amber-800">
                <LifeBuoy className="h-4 w-4" aria-hidden="true" />
              </span>
            </div>
            <h3 className="mt-3 text-base font-bold text-slate-900">
              Follow safe steps now
            </h3>
            <p className="mt-1.5 text-sm leading-relaxed text-slate-600">
              See immediate precautions while waiting—especially keeping people and livestock safe around critical animals or dirty water.
            </p>
          </div>

          <div className="rounded-xl border border-sky-200 bg-white p-5">
            <div className="flex items-center justify-between">
              <span className="font-mono text-xs font-semibold text-sky-800">
                04. Escalate
              </span>
              <span className="inline-flex h-8 w-8 items-center justify-center rounded-lg bg-sky-100 text-sky-800">
                <PhoneCall className="h-4 w-4" aria-hidden="true" />
              </span>
            </div>
            <h3 className="mt-3 text-base font-bold text-slate-900">
              Call UWA or NEMA
            </h3>
            <p className="mt-1.5 text-sm leading-relaxed text-slate-600">
              Wildlife alerts show UWA&apos;s toll-free line (<strong>0800 100 960</strong>); environment alerts show NEMA&apos;s line (<strong>0800 144 444</strong>).
            </p>
          </div>
        </div>
      </section>

      {/* What You Can Report (Nature-Colored Habitat Guide) */}
      <section aria-labelledby="habitats-heading" className="space-y-4">
        <h2
          id="habitats-heading"
          className="text-xl font-bold tracking-tight text-[#123524]"
        >
          What Community Members Can Report
        </h2>

        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <div className="rounded-xl border border-emerald-200 bg-emerald-50/75 p-5">
            <Trees className="h-5 w-5 text-emerald-800" aria-hidden="true" />
            <h3 className="mt-3 text-sm font-bold text-emerald-950">
              Forests &amp; Invasive Weeds
            </h3>
            <p className="mt-1.5 text-xs leading-relaxed text-emerald-900/85">
              Fast-spreading Lantana shrubs, tree cutting, fresh charcoal kilns, or healthy regenerating native saplings.
            </p>
          </div>

          <div className="rounded-xl border border-teal-200 bg-teal-50/75 p-5">
            <Droplets className="h-5 w-5 text-teal-800" aria-hidden="true" />
            <h3 className="mt-3 text-sm font-bold text-teal-950">
              Water &amp; Wetlands
            </h3>
            <p className="mt-1.5 text-xs leading-relaxed text-teal-900/85">
              Water hyacinth mats blocking landing sites, foamy or chemical-smelling streams, or thorny Mimosa pigra thickets.
            </p>
          </div>

          <div className="rounded-xl border border-sky-200 bg-sky-50/75 p-5">
            <PawPrint className="h-5 w-5 text-sky-800" aria-hidden="true" />
            <h3 className="mt-3 text-sm font-bold text-sky-950">
              Wild Birds &amp; Animals
            </h3>
            <p className="mt-1.5 text-xs leading-relaxed text-sky-900/85">
              Sick, weak, injured, or trapped cranes, waterbirds, and wild animals needing urgent UWA attention.
            </p>
          </div>

          <div className="rounded-xl border border-amber-200 bg-amber-50/75 p-5">
            <Sprout className="h-5 w-5 text-amber-800" aria-hidden="true" />
            <h3 className="mt-3 text-sm font-bold text-amber-950">
              Farms &amp; Healthy Fields
            </h3>
            <p className="mt-1.5 text-xs leading-relaxed text-amber-900/90">
              Fall armyworm damage in young maize, or healthy terraced fields and intact papyrus buffers as positive baselines.
            </p>
          </div>
        </div>
      </section>

      {/* Friendly Bottom Continue Bar */}
      <section className="flex flex-col items-start justify-between gap-4 rounded-xl border border-emerald-950/15 bg-white p-6 sm:flex-row sm:items-center">
        <div>
          <h2 className="text-base font-bold text-[#123524]">
            Ready to start reporting or check your area&apos;s log?
          </h2>
          <p className="mt-1 text-sm text-slate-600">
            All reports stay saved on your device—and remember, AI produces early-warning suspicions for human verification.
          </p>
        </div>

        <button
          type="button"
          onClick={onContinue}
          className="inline-flex min-h-[44px] items-center gap-2 rounded-lg bg-[#14532D] px-5 py-2.5 text-sm font-bold text-white transition-colors hover:bg-[#0F3D26] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#14532D] whitespace-nowrap shrink-0"
        >
          Continue
          <ArrowRight className="h-4 w-4" aria-hidden="true" />
        </button>
      </section>
    </div>
  );
}
