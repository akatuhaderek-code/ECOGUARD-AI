import {
  AlertCircle,
  AlertTriangle,
  CheckCircle2,
  PawPrint,
  ShieldCheck,
  Sprout,
} from "lucide-react";
import { ConfidenceLevel, PriorityLevel, ReportingAuthority } from "../types";

export function PriorityBadge({
  priority,
  size = "sm",
}: {
  priority: PriorityLevel;
  size?: "sm" | "md";
}) {
  const sizeClasses =
    size === "md" ? "px-2.5 py-1 text-xs" : "px-2 py-0.5 text-[11px]";

  if (priority === "HIGH") {
    return (
      <span
        className={`inline-flex items-center gap-1.5 rounded-md border border-red-200 bg-red-50 font-semibold tracking-wide text-red-800 whitespace-nowrap shrink-0 ${sizeClasses}`}
      >
        <AlertTriangle className="h-3.5 w-3.5 text-red-600" aria-hidden="true" />
        HIGH PRIORITY
      </span>
    );
  }

  if (priority === "MEDIUM") {
    return (
      <span
        className={`inline-flex items-center gap-1.5 rounded-md border border-amber-200 bg-amber-50 font-semibold tracking-wide text-amber-800 whitespace-nowrap shrink-0 ${sizeClasses}`}
      >
        <AlertCircle className="h-3.5 w-3.5 text-amber-600" aria-hidden="true" />
        MEDIUM PRIORITY
      </span>
    );
  }

  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-md border border-emerald-200 bg-emerald-50 font-semibold tracking-wide text-emerald-800 whitespace-nowrap shrink-0 ${sizeClasses}`}
    >
      <CheckCircle2 className="h-3.5 w-3.5 text-emerald-700" aria-hidden="true" />
      LOW PRIORITY
    </span>
  );
}

export function ConfidenceBadge({ confidence }: { confidence: ConfidenceLevel }) {
  const styleMap: Record<ConfidenceLevel, string> = {
    HIGH: "border-emerald-200 bg-white text-emerald-900",
    MEDIUM: "border-slate-200 bg-white text-slate-700",
    LOW: "border-amber-200 bg-amber-50/50 text-amber-900",
  };

  return (
    <span
      className={`inline-flex items-center rounded-md border px-2 py-0.5 text-[11px] font-medium whitespace-nowrap shrink-0 ${styleMap[confidence]}`}
    >
      Confidence: {confidence}
    </span>
  );
}

export function AuthorityBadge({
  authority,
  size = "sm",
}: {
  authority?: ReportingAuthority;
  size?: "sm" | "md";
}) {
  if (!authority) return null;

  const sizeClasses =
    size === "md" ? "px-2.5 py-1 text-xs" : "px-2 py-0.5 text-[11px]";

  if (authority === "UWA") {
    return (
      <span
        className={`inline-flex items-center gap-1.5 rounded-md border border-sky-200 bg-sky-50 font-semibold text-sky-900 whitespace-nowrap shrink-0 ${sizeClasses}`}
      >
        <PawPrint className="h-3.5 w-3.5 text-sky-700" aria-hidden="true" />
        Report to UWA (Wildlife)
      </span>
    );
  }

  if (authority === "NEMA") {
    return (
      <span
        className={`inline-flex items-center gap-1.5 rounded-md border border-emerald-300 bg-emerald-50 font-semibold text-emerald-950 whitespace-nowrap shrink-0 ${sizeClasses}`}
      >
        <ShieldCheck className="h-3.5 w-3.5 text-emerald-800" aria-hidden="true" />
        Report to NEMA (Environment)
      </span>
    );
  }

  if (authority === "BOTH") {
    return (
      <span
        className={`inline-flex items-center gap-1.5 rounded-md border border-teal-300 bg-teal-50 font-semibold text-teal-950 whitespace-nowrap shrink-0 ${sizeClasses}`}
      >
        <ShieldCheck className="h-3.5 w-3.5 text-teal-800" aria-hidden="true" />
        Report to UWA &amp; NEMA
      </span>
    );
  }

  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-md border border-slate-200 bg-slate-50 font-semibold text-slate-800 whitespace-nowrap shrink-0 ${sizeClasses}`}
    >
      <Sprout className="h-3.5 w-3.5 text-emerald-700" aria-hidden="true" />
      District Extension
    </span>
  );
}
