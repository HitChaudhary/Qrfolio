import { generateCategoryFallbackDraft } from "./categoryTemplates";

const getApiKey = () => (process.env.GEMINI_API_KEY || process.env.GOOGLE_API_KEY || "").trim();

export const BANNED_PHRASES = [
  "hands down",
  "best in town",
  "one of the best in the area",
  "top notch",
  "top tier",
  "top-rated",
  "5 star",
  "5-star",
  "10/10",
  "from start to finish",
  "highly recommended",
  "exceeded expectations",
  "go-to spot",
  "don't think twice",
  "truly one of the best",
];

export const SYSTEM_PROMPT = `You help a real customer put their own experience into words. Write a short Google review draft in first person.
Rules:
1. Use ONLY the facts given: the selected tags, the personal mention, the improvement note, the business name and category. Do not invent anything else: no prices, staff names, dates, cleanliness, speed, or atmosphere unless provided.
2. Write 1 to 4 sentences. Pick a random length and a random opening style each time: start with the detail, start with the reason for visiting, or start with the feeling.
3. Sound like an ordinary person: simple words, natural rhythm, at most one exclamation mark, no hype.
4. Mention the business name at most once, and only if it fits naturally. Use the personal mention (course, service, person, area) exactly as given if present. Never force keywords.
5. If an improvement note is given, include it politely as a small suggestion.
6. Write in the requested language. For Hinglish, use Roman-script Hindi mixed with English the way people text. For Gujarati, use Gujarati script.
7. Never mention star ratings or scores.
8. Banned phrases: hands down, best in town, one of the best in the area, top notch, top tier, top-rated, 5 star, 5-star, 10/10, from start to finish, highly recommended, exceeded expectations, go-to spot, don't think twice, truly one of the best.
Return only the review text.`;

export interface GenerateDraftParams {
  businessName: string;
  category: string;
  cityArea?: string;
  selectedTags: string[];
  personalMention?: string;
  improvementNote?: string;
  language: string; // en | hinglish | gujarati | hindi
  previousDrafts?: string[];
  templateIndex?: number;
}

export function hasBannedPhrase(text: string): boolean {
  const lower = text.toLowerCase();
  return BANNED_PHRASES.some((phrase) => lower.includes(phrase));
}

export function countSentences(text: string): number {
  const parts = text
    .trim()
    .split(/[.!?।\n]+/)
    .map((s) => s.trim())
    .filter((s) => s.length > 0);
  return parts.length;
}

export function tokenize(text: string): Set<string> {
  const tokens = text
    .toLowerCase()
    .replace(/[^\w\s\u0900-\u097F\u0A80-\u0AFF]/g, " ")
    .split(/\s+/)
    .map((t) => t.trim())
    .filter((t) => t.length > 1);
  return new Set(tokens);
}

export function jaccardSimilarity(textA: string, textB: string): number {
  const setA = tokenize(textA);
  const setB = tokenize(textB);
  if (setA.size === 0 && setB.size === 0) return 1.0;
  if (setA.size === 0 || setB.size === 0) return 0.0;

  let intersectionCount = 0;
  for (const token of setA) {
    if (setB.has(token)) {
      intersectionCount++;
    }
  }

  const unionCount = setA.size + setB.size - intersectionCount;
  return unionCount === 0 ? 0 : intersectionCount / unionCount;
}

export function isTooSimilar(newText: string, previousDrafts: string[]): boolean {
  for (const prev of previousDrafts) {
    if (!prev || typeof prev !== "string") continue;
    if (jaccardSimilarity(newText, prev) > 0.6) {
      return true;
    }
  }
  return false;
}

function buildUserPrompt(params: GenerateDraftParams): string {
  const tagsStr = params.selectedTags.length > 0 ? params.selectedTags.join(", ") : "None";
  const lines = [
    `Facts provided:`,
    `- Business Name: ${params.businessName || "This place"}`,
    `- Category: ${params.category || "Service"}`,
  ];
  if (params.cityArea) lines.push(`- City/Area: ${params.cityArea}`);
  if (tagsStr !== "None") lines.push(`- Selected Experience Tags: ${tagsStr}`);
  if (params.personalMention) lines.push(`- Personal Mention: ${params.personalMention}`);
  if (params.improvementNote) lines.push(`- Improvement Note: ${params.improvementNote}`);
  lines.push(`- Requested Language: ${params.language}`);
  lines.push(`Write a natural review between 1 and 4 sentences following all rules.`);
  return lines.join("\n");
}

async function callGemini(userPrompt: string, apiKey: string): Promise<string> {
  const url = `https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash:generateContent?key=${encodeURIComponent(
    apiKey
  )}`;

  const response = await fetch(url, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      system_instruction: {
        parts: [{ text: SYSTEM_PROMPT }],
      },
      contents: [
        {
          role: "user",
          parts: [{ text: userPrompt }],
        },
      ],
      generationConfig: {
        temperature: 0.9,
        maxOutputTokens: 250,
      },
    }),
  });

  if (!response.ok) {
    const errorBody = await response.text();
    throw new Error(`Gemini API responded with status ${response.status}: ${errorBody}`);
  }

  const data = (await response.json()) as {
    candidates?: Array<{
      content?: {
        parts?: Array<{ text?: string }>;
      };
    }>;
  };

  const text = data?.candidates?.[0]?.content?.parts?.[0]?.text;
  if (!text || typeof text !== "string") {
    throw new Error("No text candidate found in Gemini response");
  }

  return text.trim().replace(/^["']+|["']+$/g, "").trim();
}

// Deterministic rule-compliant fallback for offline / no-key execution
export function generateLocalCompliantDraft(params: GenerateDraftParams, attempt: number): string {
  const categoryDraft = generateCategoryFallbackDraft({
    businessName: params.businessName,
    category: params.category,
    selectedTags: params.selectedTags,
    personalMention: params.personalMention,
    improvementNote: params.improvementNote,
    language: params.language,
    attempt,
    templateIndex: params.templateIndex,
  });
  if (categoryDraft) {
    return categoryDraft;
  }

  const { businessName, selectedTags, personalMention, improvementNote, language } = params;
  const lang = (language || "en").toLowerCase();
  const tags = selectedTags.length > 0 ? selectedTags.join(" and ").toLowerCase() : "";
  const mention = personalMention?.trim() || "";
  const bName = businessName.trim() || "here";

  const improvementSentence = improvementNote?.trim()
    ? lang === "hinglish"
      ? ` Agar ${improvementNote.trim().toLowerCase()} thoda behtar ho jaye toh aur accha hoga.`
      : lang === "gujarati"
      ? ` જો ${improvementNote.trim()} થોડું સુધરે તો વધુ સારું રહેશે.`
      : lang === "hindi"
      ? ` यदि ${improvementNote.trim()} में थोड़ा सुधार हो जाए तो और भी अच्छा रहेगा।`
      : ` It would be even nicer if ${improvementNote.trim().toLowerCase()} could be improved a bit.`
    : "";

  if (lang === "hinglish") {
    const options = [
      mention
        ? `${bName} me ${mention} try kiya aur kaafi accha laga.${tags ? ` Yaha ka ${tags} sach me pasand aaya.` : ""}${improvementSentence}`
        : `${bName} me visit karke accha laga.${tags ? ` Khaaskar yaha ka ${tags} badhiya tha.` : ""}${improvementSentence}`,
      tags
        ? `${tags.charAt(0).toUpperCase() + tags.slice(1)} ka experience ${bName} me kaafi sahi raha.${mention ? ` Khaas karke ${mention} bahut accha tha.` : ""}${improvementSentence}`
        : `${bName} ka overall experience kaafi accha raha.${mention ? ` ${mention} bhi pasand aaya.` : ""}${improvementSentence}`,
      `${bName} visit kiya tha.${tags ? ` ${tags.charAt(0).toUpperCase() + tags.slice(1)} waqai me accha tha.` : ""}${mention ? ` ${mention} was good.` : ""}${improvementSentence}`,
    ];
    return options[attempt % options.length];
  }

  if (lang === "gujarati") {
    const options = [
      mention
        ? `${bName} ખાતે ${mention} નો અનુભવ ખરેખર સારો રહ્યો.${tags ? ` અહીંનું ${tags} ખૂબ ગમ્યું.` : ""}${improvementSentence}`
        : `${bName} ની મુલાકાત સારી રહી.${tags ? ` ખાસ કરીને અહીંનું ${tags} ઘણું સારું હતું.` : ""}${improvementSentence}`,
      tags
        ? `${bName} માં ${tags} નો અનુભવ સંતોષકારક રહ્યો.${mention ? ` વિશેષરૂપે ${mention} ગમ્યું.` : ""}${improvementSentence}`
        : `${bName} ખાતે સરસ અનુભવ રહ્યો.${mention ? ` ${mention} માટે આભાર.` : ""}${improvementSentence}`,
      `${bName} ની મુલાકાત લીધી હતી.${tags ? ` અહીં ${tags} સારું લાગ્યું.` : ""}${mention ? ` ${mention} પણ સારું હતું.` : ""}${improvementSentence}`,
    ];
    return options[attempt % options.length];
  }

  if (lang === "hindi") {
    const options = [
      mention
        ? `${bName} में ${mention} का अनुभव बहुत अच्छा रहा।${tags ? ` यहाँ ${tags} वास्तव में सराहनीय था।` : ""}${improvementSentence}`
        : `${bName} में आकर अच्छा लगा।${tags ? ` यहाँ का ${tags} बहुत बढ़िया था।` : ""}${improvementSentence}`,
      tags
        ? `${bName} में ${tags} का अनुभव संतोषजनक रहा।${mention ? ` विशेष रूप से ${mention} काफी पसंद आया।` : ""}${improvementSentence}`
        : `${bName} में सेवा और अनुभव अच्छा रहा।${mention ? ` ${mention} भी अच्छा लगा।` : ""}${improvementSentence}`,
      `${bName} गया था।${tags ? ` यहाँ ${tags} बहुत अच्छा लगा।` : ""}${mention ? ` विशेष रूप से ${mention} पसंद आया।` : ""}${improvementSentence}`,
    ];
    return options[attempt % options.length];
  }

  // English
  const options = [
    mention
      ? `Stopped by ${bName} for ${mention} and was really pleased with the visit.${tags ? ` The ${tags} was great.` : ""}${improvementSentence}`
      : `Had a very pleasant experience at ${bName}.${tags ? ` The ${tags} was noticeable and well handled.` : ""}${improvementSentence}`,
    tags
      ? `Really appreciated the ${tags} at ${bName}.${mention ? ` The ${mention} was handled nicely.` : ""}${improvementSentence}`
      : `Visited ${bName} recently and had a smooth visit.${mention ? ` Really enjoyed the ${mention}.` : ""}${improvementSentence}`,
    mention
      ? `The ${mention} at ${bName} was just what I needed.${tags ? ` Also appreciated the ${tags}.` : ""}${improvementSentence}`
      : `Came to ${bName} and enjoyed the ${tags || "experience"}.${improvementSentence}`,
  ];
  return options[attempt % options.length];
}

export async function generateDraftWithGemini(
  params: GenerateDraftParams
): Promise<{ draft: string; attempts: number }> {
  const previousDrafts = params.previousDrafts || [];
  const userPrompt = buildUserPrompt(params);
  const apiKey = getApiKey();

  let candidate = "";
  let successfulDraft = "";
  let attempts = 0;
  const maxAttempts = 3;

  for (let i = 0; i < maxAttempts; i++) {
    attempts++;
    try {
      if (apiKey) {
        candidate = await callGemini(userPrompt, apiKey);
      } else {
        candidate = generateLocalCompliantDraft(params, i);
      }
    } catch (err) {
      console.warn(`[geminiDraft] Attempt ${attempts} failed (${(err as Error).message}), using fallback`);
      candidate = generateLocalCompliantDraft(params, i);
    }

    const cleanCandidate = candidate.trim().replace(/^["']+|["']+$/g, "").trim();

    // 1. Check banned phrases
    if (hasBannedPhrase(cleanCandidate)) {
      continue;
    }

    // 2. Check sentence count (1 to 4 sentences)
    const sentenceCount = countSentences(cleanCandidate);
    if (sentenceCount < 1 || sentenceCount > 4) {
      continue;
    }

    // 3. Check Jaccard similarity against previous drafts (must be <= 0.6)
    if (isTooSimilar(cleanCandidate, previousDrafts)) {
      continue;
    }

    successfulDraft = cleanCandidate;
    break;
  }

  if (!successfulDraft) {
    // If strict checks failed 3 times, construct a clean guaranteed compliant version
    successfulDraft = generateLocalCompliantDraft(params, attempts);
  }

  return { draft: successfulDraft, attempts };
}
