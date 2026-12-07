import "dotenv/config";
import express from "express";
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";
import { GoogleGenAI, ThinkingLevel, Type } from "@google/genai";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT) || 3000;
const MODEL_NAME = "gemini-4-hydrogen";
const FALLBACK_MODEL_NAME = "gemini-3.1-flash-lite";

const FIELD_ANALYST_SYSTEM_INSTRUCTION =
  "You are an environmental field analyst for Uganda. Assess community reports about plants, animals, water and habitats. Think water hyacinth, lantana, mimosa pigra, fall armyworm, encroachment, pollution. You MAY say you cannot confidently identify something. Never claim a verified emergency — you produce a suspicion for human investigation. Write for ordinary people, not scientists.";

function getGeminiClient(): GoogleGenAI {
  const apiKey = process.env.GEMINI_API_KEY || process.env.API_KEY;
  if (!apiKey) {
    throw new Error(
      "Missing GEMINI_API_KEY or API_KEY in server environment. Configure it in Settings > Secrets."
    );
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        "User-Agent": "aistudio-build",
      },
    },
  });
}

let geminiQueue: Promise<unknown> = Promise.resolve();

function enqueueGeminiCall<T>(task: () => Promise<T>): Promise<T> {
  const run = geminiQueue.then(task, task);
  geminiQueue = run.catch(() => {});
  return run;
}

function isRateOrAvailabilityError(err: unknown): boolean {
  const msg = err instanceof Error ? err.message : String(err);
  return (
    msg.includes("503") ||
    msg.includes("UNAVAILABLE") ||
    msg.includes("429") ||
    msg.includes("RESOURCE_EXHAUSTED")
  );
}

function parseRetryDelayMs(err: unknown, attempt: number): number {
  const msg = err instanceof Error ? err.message : String(err);
  const match = msg.match(/retry(?:Delay| in)\s*[:=]?\s*"?(\d+(?:\.\d+)?)s/i);
  if (match) {
    const seconds = Number(match[1]);
    if (Number.isFinite(seconds) && seconds > 0) {
      return Math.min(Math.ceil(seconds * 1000) + 300, 12000);
    }
  }
  return Math.min(1500 * Math.pow(2, attempt - 1), 8000);
}

async function generateContentWithRetry(
  ai: GoogleGenAI,
  params: Parameters<GoogleGenAI["models"]["generateContent"]>[0]
) {
  return enqueueGeminiCall(async () => {
    const modelsToTry = [
      { model: params.model || MODEL_NAME, useLowThinking: true, attempts: 3 },
      { model: FALLBACK_MODEL_NAME, useLowThinking: false, attempts: 2 },
    ];

    let lastError: unknown;

    for (const candidate of modelsToTry) {
      for (let attempt = 1; attempt <= candidate.attempts; attempt++) {
        try {
          const nextConfig =
            candidate.useLowThinking && params.config
              ? {
                  ...params.config,
                  thinkingConfig: { thinkingLevel: ThinkingLevel.LOW },
                }
              : params.config;

          return await ai.models.generateContent({
            ...params,
            model: candidate.model,
            config: nextConfig,
          });
        } catch (err) {
          lastError = err;
          if (!isRateOrAvailabilityError(err)) {
            throw err;
          }
          if (attempt < candidate.attempts) {
            await new Promise((resolve) =>
              setTimeout(resolve, parseRetryDelayMs(err, attempt))
            );
          }
        }
      }
    }

    throw lastError;
  });
}

function formatApiError(err: unknown, fallback: string): string {
  const raw = err instanceof Error ? err.message : fallback;
  if (raw.includes("503") || raw.includes("UNAVAILABLE")) {
    return "The AI analysis service is temporarily busy. Please try again in a few seconds.";
  }
  if (raw.includes("429") || raw.includes("RESOURCE_EXHAUSTED")) {
    return "Free-tier Gemini API request quota is temporarily saturated. Wait a moment and retry, or select a billing-enabled API key in Settings > Secrets for higher throughput.";
  }
  if (raw.includes("API_KEY_INVALID") || raw.includes("PERMISSION_DENIED")) {
    return "The server Gemini API key is missing or invalid. Please check Settings > Secrets.";
  }
  return raw || fallback;
}

async function startServer() {
  const app = express();
  app.use(express.json({ limit: "20mb" }));

  app.post("/api/analyze", async (req, res) => {
    try {
      const {
        location,
        description,
        imageBase64,
        imageMimeType,
        images,
        language,
        recentReports,
      } = req.body as {
        location?: string;
        description?: string;
        imageBase64?: string;
        imageMimeType?: string;
        images?: Array<{ base64: string; mimeType: string }>;
        language?: string;
        recentReports?: Array<{
          location: string;
          subject: string;
          possible_threats: string[];
          priority: string;
          createdAt: string;
        }>;
      };

      const trimmedLocation = (location || "").trim();
      const trimmedDescription = (description || "").trim();
      const chosenLanguage = (language || "English only").trim();
      const wantsLocalTranslation =
        chosenLanguage !== "" && chosenLanguage !== "English only";

      const uploadedImages: Array<{ base64: string; mimeType: string }> =
        Array.isArray(images) && images.length > 0
          ? images
              .filter((img) => img && img.base64 && img.mimeType)
              .slice(0, 5)
          : imageBase64 && imageMimeType
            ? [{ base64: imageBase64, mimeType: imageMimeType }]
            : [];

      if (!trimmedLocation) {
        res.status(400).json({ error: "Please provide a location name." });
        return;
      }

      if (!trimmedDescription && uploadedImages.length === 0) {
        res
          .status(400)
          .json({ error: "Please take/upload at least one photo or add a short note." });
        return;
      }

      const ai = getGeminiClient();

      const parts: Array<
        | { text: string }
        | { inlineData: { mimeType: string; data: string } }
      > = [];

      for (const img of uploadedImages) {
        parts.push({
          inlineData: {
            mimeType: img.mimeType,
            data: img.base64,
          },
        });
      }

      const areaMatches = Array.isArray(recentReports)
        ? recentReports.slice(0, 8).map((r) => ({
            location: r.location,
            date: r.createdAt,
            priority: r.priority,
            subject: r.subject,
          }))
        : [];

      const promptLines = [
        `Location reported: ${trimmedLocation}`,
        `Number of field photos attached: ${uploadedImages.length}`,
        `Community note: ${
          trimmedDescription ||
          "No written description provided — the community member uploaded photo(s) only. Carefully examine all attached photos and describe everything important you can see in plain, simple words (plant shape/flowers/thorns, water color/foam/scum, bird or animal appearance, crop damage, tree cutting, or healthy signs)."
        }`,
        "",
        "Administrative location details rule for Uganda:",
        "- Based on the location name provided by the user, identify Uganda's administrative hierarchy in 'location_details':",
        "  - 'region': Ugandan region (e.g. 'Central Region', 'Western Region', 'Eastern Region', or 'Northern Region').",
        "  - 'district': Ugandan district or city (e.g. 'Buikwe District', 'Wakiso District', 'Mbarara City / District').",
        "  - 'subcounty': Most likely sub-county, town council, or division (e.g. 'Najjembe Sub-county', 'Katabi Town Council'). If the user only gave a broad landmark or district without enough detail to know the exact sub-county, state the closest known sub-county or say 'Verify exact sub-county locally'.",
        "",
        "Authority routing rules for Uganda:",
        "- Choose 'UWA' (Uganda Wildlife Authority) for animal or wildlife-related issues (sick, injured, trapped, or dead wild birds/animals, wildlife conflict, poaching).",
        "- Choose 'NEMA' (National Environment Management Authority) for environmental issues (water pollution, chemical/foam discharge, wetland drainage, invasive weeds like water hyacinth, lantana, mimosa pigra, forest clearing/charcoal encroachment).",
        "- Choose 'BOTH' when an environmental hazard directly threatens wildlife (e.g., poisoned or polluted wetland affecting waterbirds, or invasive weeds choking wildlife habitat).",
        "- Choose 'LOCAL_EXTENSION' for routine farm crop pests (e.g., fall armyworm) or local agricultural checks.",
        "",
        "Interim remedies rule:",
        "- In 'interim_remedies', give clear, safe, practical steps the reporter can do RIGHT NOW while waiting for UWA, NEMA, or local officers to respond.",
        "- Especially if an animal or bird looks critically ill, injured, or close to dying: advise keeping people, children, dogs, and livestock away; NOT touching bare-handed (disease/poison safety); reducing noise/crowding so the animal is not stressed; keeping weak animals shaded from harsh sun without forcing food/water; and marking the exact spot safely until UWA/veterinary staff arrive.",
        "",
        wantsLocalTranslation
          ? `Local language requirement: Write 'local_language_summary' in natural, everyday ${chosenLanguage} spoken in Uganda (and set 'local_language' to '${chosenLanguage}').`
          : "Local language requirement: The user selected 'English only'. Set 'local_language' to 'English only' and set 'local_language_summary' to an empty string ''.",
        "",
        areaMatches.length > 0
          ? `Recent community reports logged locally for pattern comparison: ${JSON.stringify(
              areaMatches
            )}`
          : "No prior community reports are logged locally yet; base pattern_analysis on visual spread/stage cues in the report.",
        "",
        "Assess this Ugandan community environmental report and return structured JSON triage fields, including visual descriptions across all attached photos, possible threats, pattern analysis, administrative location details, authority routing, and interim remedies.",
        "Remember: never claim a verified emergency; frame urgent findings as suspicions for human investigation, and write clearly for ordinary community members.",
      ];

      parts.push({ text: promptLines.join("\n") });

      const response = await generateContentWithRetry(ai, {
        model: MODEL_NAME,
        contents: { parts },
        config: {
          systemInstruction: FIELD_ANALYST_SYSTEM_INSTRUCTION,
          responseMimeType: "application/json",
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              subject: {
                type: Type.STRING,
                description:
                  "Short plain-language name of what was observed (e.g., 'Suspected Lantana camara spread' or 'Sick waterbird near shoreline').",
              },
              what_i_see: {
                type: Type.STRING,
                description:
                  "Detailed, plain-language visual description across all attached photos and/or details from the report (plant leaves/flowers/thorns, water color/foam, animal posture/symptoms, habitat state). State honestly if something cannot be confidently identified.",
              },
              possible_threats: {
                type: Type.ARRAY,
                items: { type: Type.STRING },
                description:
                  "Possible environmental threats or normal/healthy conditions (e.g., 'Lantana camara invasion', 'Water pollution', or 'Healthy crop stand').",
              },
              pattern_analysis: {
                type: Type.STRING,
                description:
                  "Plain-language pattern analysis: describe signs of spread, clustering, or stage visible in the photo(s)/report and whether it matches or adds to recent reports in the same or nearby Ugandan areas.",
              },
              location_details: {
                type: Type.OBJECT,
                properties: {
                  region: {
                    type: Type.STRING,
                    description: "Ugandan region (e.g., Central Region, Western Region, Eastern Region, Northern Region).",
                  },
                  district: {
                    type: Type.STRING,
                    description: "Ugandan district or city name.",
                  },
                  subcounty: {
                    type: Type.STRING,
                    description: "Sub-county, town council, or division (or honest note to verify locally if unclear).",
                  },
                },
                required: ["region", "district", "subcounty"],
              },
              confidence: {
                type: Type.STRING,
                enum: ["LOW", "MEDIUM", "HIGH"],
                description:
                  "Confidence level in the visual/text assessment: LOW, MEDIUM, or HIGH.",
              },
              priority: {
                type: Type.STRING,
                enum: ["LOW", "MEDIUM", "HIGH"],
                description:
                  "Investigation priority: LOW (healthy or routine), MEDIUM (needs local check), HIGH (suspected fast spread, water contamination, critical/dying wildlife, or forest encroachment).",
              },
              reporting_authority: {
                type: Type.STRING,
                enum: ["UWA", "NEMA", "BOTH", "LOCAL_EXTENSION"],
                description:
                  "Primary Ugandan authority to alert: UWA for animal/wildlife issues, NEMA for environmental/pollution/invasive weed issues, BOTH when both wildlife and environment are directly affected, or LOCAL_EXTENSION for farm crop pests.",
              },
              authority_reason: {
                type: Type.STRING,
                description:
                  "One clear sentence explaining why to report to UWA, NEMA, both, or local extension officers.",
              },
              why_it_matters: {
                type: Type.STRING,
                description:
                  "Why this observation matters to local farming, fishing, water safety, wildlife, or forests in Uganda.",
              },
              recommended_action: {
                type: Type.STRING,
                description:
                  "Who to notify (UWA, NEMA, NFA, or District Vet/Agri officer) and what details to share.",
              },
              interim_remedies: {
                type: Type.STRING,
                description:
                  "Practical, safe interim steps the reporter can take right now while waiting for UWA/NEMA/officers to arrive—especially emergency stabilization/safety precautions for critical/dying animals, polluted water, or spreading weeds.",
              },
              local_language: {
                type: Type.STRING,
                description:
                  "The selected Ugandan language name (e.g. Rukiga, Acholi, Alur, Lusoga, Luganda) or 'English only'.",
              },
              local_language_summary: {
                type: Type.STRING,
                description:
                  "Clear, accessible summary in the selected Ugandan language (or empty string if 'English only').",
              },
            },
            required: [
              "subject",
              "what_i_see",
              "possible_threats",
              "pattern_analysis",
              "location_details",
              "confidence",
              "priority",
              "reporting_authority",
              "authority_reason",
              "why_it_matters",
              "recommended_action",
              "interim_remedies",
              "local_language",
              "local_language_summary",
            ],
          },
        },
      });

      const rawText = (response.text || "").trim();
      if (!rawText) {
        res.status(502).json({ error: "Empty analysis returned by the model." });
        return;
      }

      const parsed = JSON.parse(rawText);
      res.json(parsed);
    } catch (err) {
      const message = formatApiError(err, "Failed to analyze report.");
      console.error("Error in /api/analyze:", err);
      res.status(500).json({ error: message });
    }
  });

  app.post("/api/insights", async (req, res) => {
    try {
      const { reports, language } = req.body as {
        language?: string;
        reports?: Array<{
          location: string;
          createdAt: string;
          subject: string;
          what_i_see: string;
          possible_threats: string[];
          priority: string;
          confidence: string;
          why_it_matters: string;
          reporting_authority?: string;
        }>;
      };

      if (!Array.isArray(reports) || reports.length === 0) {
        res
          .status(400)
          .json({ error: "At least one report is needed to generate insights." });
        return;
      }

      const chosenLanguage = (language || "English only").trim();
      const wantsLocalTranslation =
        chosenLanguage !== "" && chosenLanguage !== "English only";

      const ai = getGeminiClient();

      const reportDigest = reports.slice(0, 25).map((r, idx) => ({
        index: idx + 1,
        location: r.location,
        date: r.createdAt,
        priority: r.priority,
        authority: r.reporting_authority || "NEMA",
        confidence: r.confidence,
        subject: r.subject,
        possible_threats: r.possible_threats,
        observation: r.what_i_see,
      }));

      const prompt = [
        "Analyze the following Ugandan community environmental and wildlife field reports and identify emerging patterns, spatial clusters, and early-warning narratives.",
        "Note which trends require NEMA coordination (environmental/water/weeds/forests) vs UWA coordination (sick/injured wildlife, human-wildlife conflict).",
        wantsLocalTranslation
          ? `Write 'local_language_briefing' in natural, everyday ${chosenLanguage} spoken in Uganda (and set 'local_language' to '${chosenLanguage}').`
          : "The user selected 'English only'. Set 'local_language' to 'English only' and 'local_language_briefing' to an empty string ''.",
        "Remember: frame findings as early-warning suspicions for human field verification rather than confirmed emergencies, and write in plain language for community coordinators and local conservation teams.",
        "",
        JSON.stringify(reportDigest),
      ].join("\n");

      const response = await generateContentWithRetry(ai, {
        model: MODEL_NAME,
        contents: prompt,
        config: {
          systemInstruction: FIELD_ANALYST_SYSTEM_INSTRUCTION,
          responseMimeType: "application/json",
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              headline: {
                type: Type.STRING,
                description:
                  "Concise plain-language headline summarizing the main environmental trend across the reports.",
              },
              executive_summary: {
                type: Type.STRING,
                description:
                  "2-3 sentence overview connecting patterns across locations, noting both risks and healthy baseline areas.",
              },
              narratives: {
                type: Type.ARRAY,
                items: {
                  type: Type.OBJECT,
                  properties: {
                    title: { type: Type.STRING },
                    severity: {
                      type: Type.STRING,
                      enum: ["LOW", "MEDIUM", "HIGH"],
                    },
                    affected_locations: {
                      type: Type.ARRAY,
                      items: { type: Type.STRING },
                    },
                    narrative: {
                      type: Type.STRING,
                      description:
                        "Plain-language emerging threat narrative explaining how multiple reports connect and what early warning sign they suggest.",
                    },
                    suggested_coordination: {
                      type: Type.STRING,
                      description:
                        "Practical verification and coordination step specifying UWA, NEMA, or local community teams.",
                    },
                  },
                  required: [
                    "title",
                    "severity",
                    "affected_locations",
                    "narrative",
                    "suggested_coordination",
                  ],
                },
              },
              local_language: {
                type: Type.STRING,
              },
              local_language_briefing: {
                type: Type.STRING,
                description:
                  "Short community briefing in the chosen Ugandan language (or empty string if 'English only').",
              },
            },
            required: [
              "headline",
              "executive_summary",
              "narratives",
              "local_language",
              "local_language_briefing",
            ],
          },
        },
      });

      const rawText = (response.text || "").trim();
      if (!rawText) {
        res.status(502).json({ error: "Empty insights returned by the model." });
        return;
      }

      const parsed = JSON.parse(rawText);
      res.json(parsed);
    } catch (err) {
      const message = formatApiError(err, "Failed to generate insights.");
      console.error("Error in /api/insights:", err);
      res.status(500).json({ error: message });
    }
  });

  if (process.env.NODE_ENV !== "production") {
    const { createServer: createViteServer } = await import("vite");
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.resolve(__dirname, "dist");
    app.use(express.static(distPath));
    app.get("/{*path}", (_req, res) => {
      const indexHtml = path.join(distPath, "index.html");
      if (fs.existsSync(indexHtml)) {
        res.sendFile(indexHtml);
      } else {
        res.status(404).send("Build artifacts not found.");
      }
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`ECOGUARD AI server running on http://0.0.0.0:${PORT}`);
  });
}

startServer();
