import {
  EnvironmentalReport,
  InsightsResult,
  UGANDAN_LANGUAGES,
  UgandanLanguage,
} from "../types";

const REPORTS_STORAGE_KEY = "ecoguard_ai_reports_v1";
const INSIGHTS_STORAGE_KEY = "ecoguard_ai_insights_v1";
const LANGUAGE_STORAGE_KEY = "ecoguard_ai_language_v1";

export function loadLanguageFromStorage(): UgandanLanguage {
  try {
    const raw = window.localStorage.getItem(LANGUAGE_STORAGE_KEY);
    if (raw && (UGANDAN_LANGUAGES as readonly string[]).includes(raw)) {
      return raw as UgandanLanguage;
    }
    return "English only";
  } catch {
    return "English only";
  }
}

export function saveLanguageToStorage(language: UgandanLanguage): void {
  try {
    window.localStorage.setItem(LANGUAGE_STORAGE_KEY, language);
  } catch {
    // Ignore storage errors
  }
}

export function loadReportsFromStorage(): EnvironmentalReport[] {
  try {
    const raw = window.localStorage.getItem(REPORTS_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed;
  } catch {
    return [];
  }
}

export function saveReportsToStorage(reports: EnvironmentalReport[]): void {
  try {
    window.localStorage.setItem(REPORTS_STORAGE_KEY, JSON.stringify(reports));
  } catch (err) {
    // If localStorage is full because of photo thumbnails, retry keeping only the 4 newest reports' photos
    console.warn("Storage quota warning, trimming older embedded photos:", err);
    try {
      const compacted = reports.map((r, index) =>
        index >= 4
          ? { ...r, photoDataUrl: undefined, photoDataUrls: undefined }
          : r
      );
      window.localStorage.setItem(REPORTS_STORAGE_KEY, JSON.stringify(compacted));
    } catch {
      // Last-resort: strip all photos so structured triage text always persists
      const textOnly = reports.map((r) => ({
        ...r,
        photoDataUrl: undefined,
        photoDataUrls: undefined,
      }));
      window.localStorage.setItem(REPORTS_STORAGE_KEY, JSON.stringify(textOnly));
    }
  }
}

export function loadInsightsFromStorage(): InsightsResult | null {
  try {
    const raw = window.localStorage.getItem(INSIGHTS_STORAGE_KEY);
    if (!raw) return null;
    return JSON.parse(raw) as InsightsResult;
  } catch {
    return null;
  }
}

export function saveInsightsToStorage(insights: InsightsResult | null): void {
  try {
    if (!insights) {
      window.localStorage.removeItem(INSIGHTS_STORAGE_KEY);
      return;
    }
    window.localStorage.setItem(INSIGHTS_STORAGE_KEY, JSON.stringify(insights));
  } catch {
    // Ignore storage errors for cached insights
  }
}

export async function compressImageToDataUrl(
  file: File,
  maxDimension = 960,
  quality = 0.78
): Promise<{ dataUrl: string; base64: string; mimeType: string }> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error("Could not read image file."));
    reader.onload = () => {
      const img = new Image();
      img.onerror = () => reject(new Error("Invalid image format."));
      img.onload = () => {
        let { width, height } = img;
        if (width > maxDimension || height > maxDimension) {
          if (width >= height) {
            height = Math.round((height * maxDimension) / width);
            width = maxDimension;
          } else {
            width = Math.round((width * maxDimension) / height);
            height = maxDimension;
          }
        }

        const canvas = document.createElement("canvas");
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext("2d");
        if (!ctx) {
          reject(new Error("Could not process image in browser."));
          return;
        }
        ctx.drawImage(img, 0, 0, width, height);
        const mimeType = "image/jpeg";
        const dataUrl = canvas.toDataURL(mimeType, quality);
        const base64 = dataUrl.split(",")[1] || "";
        resolve({ dataUrl, base64, mimeType });
      };
      img.src = reader.result as string;
    };
    reader.readAsDataURL(file);
  });
}
