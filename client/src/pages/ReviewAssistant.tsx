import axios from "axios";
import {
  ArrowLeft,
  Check,
  ExternalLink,
  Globe,
  QrCode,
  RotateCw,
  Sparkles,
} from "lucide-react";
import { useEffect, useMemo, useRef, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { API_BASE, api } from "../lib/api";
import {
  generateReviewDraft,
  getCategoryAttributes,
  getShuffledTemplateIndices,
  shuffleArray,
  type ReviewLanguage,
} from "../lib/reviewSuggestions";
import { QrfolioIconMark } from "../components/QrfolioLogo";
import type { PublicLink, PublicProfileData } from "../lib/types";

type State =
  | { status: "loading" }
  | { status: "ok"; data: PublicProfileData; link: PublicLink }
  | { status: "notfound"; message?: string }
  | { status: "error" };

const isSafeHref = (url: string) => /^(https?:|tel:|mailto:)/i.test(url);

export default function ReviewAssistant() {
  const { slug, linkId } = useParams();
  const navigate = useNavigate();
  const [state, setState] = useState<State>({ status: "loading" });

  useEffect(() => {
    if (!slug) {
      setState({ status: "notfound", message: "Page not found" });
      return;
    }

    let cancelled = false;
    setState({ status: "loading" });

    api
      .get<{ data: PublicProfileData }>(`/public/${encodeURIComponent(slug)}`)
      .then((res) => {
        if (cancelled) return;
        const profile = res.data.data;
        // Find matching google-reviews link
        let link: PublicLink | undefined;
        if (linkId) {
          link = profile.links.find((l) => l.id === linkId);
        }
        if (!link) {
          link = profile.links.find((l) => l.icon === "google-reviews");
        }

        if (!link) {
          setState({
            status: "notfound",
            message: "No active Google Review link found for this business.",
          });
          return;
        }

        setState({ status: "ok", data: profile, link });
      })
      .catch((err) => {
        if (cancelled) return;
        setState(
          axios.isAxiosError(err) && err.response?.status === 404
            ? { status: "notfound" }
            : { status: "error" }
        );
      });

    return () => {
      cancelled = true;
    };
  }, [slug, linkId]);

  useEffect(() => {
    if (state.status === "ok") {
      document.title = `Share Experience - ${state.data.businessName} | QrFolio`;
    }
    return () => {
      document.title = "QrFolio - Smart Dynamic QR Portfolios";
    };
  }, [state]);

  return (
    <main className="relative min-h-screen bg-[#fafbfc] px-4 py-6 sm:py-10 flex flex-col items-center justify-between font-sans selection:bg-[#d4f04d] selection:text-slate-950">
      {/* Ambient background soft glows */}
      <div className="fixed top-0 left-1/2 -translate-x-1/2 w-full max-w-xl h-96 bg-gradient-to-b from-sky-100/50 via-slate-100/30 to-transparent pointer-events-none blur-3xl -z-10" />
      <div className="fixed bottom-0 right-0 w-80 h-80 bg-[#d4f04d]/10 rounded-full blur-3xl pointer-events-none -z-10" />

      <div className="w-full max-w-md mx-auto flex-1">
        {state.status === "loading" && <AssistantSkeleton />}
        {state.status === "notfound" && (
          <div className="py-16 text-center rounded-3xl bg-white p-8 border border-slate-200 shadow-xs">
            <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-slate-950 text-[#d4f04d] shadow-sm">
              <QrCode size={32} />
            </div>
            <h1 className="mt-4 text-xl font-black text-slate-950 font-display">Review Assistant Not Available</h1>
            <p className="mt-2 text-xs sm:text-sm text-slate-500 max-w-xs mx-auto leading-relaxed">
              {state.message || "This review page is unavailable or has been deactivated."}
            </p>
            <button
              onClick={() => (slug ? navigate(`/p/${slug}`) : navigate("/"))}
              className="mt-6 inline-flex items-center gap-2 rounded-full bg-slate-950 px-5 py-2.5 text-xs font-black text-white hover:bg-slate-800 transition-colors"
            >
              Back to Business Page
            </button>
          </div>
        )}
        {state.status === "error" && (
          <div className="py-16 text-center rounded-3xl bg-white p-8 border border-slate-200 shadow-xs">
            <h1 className="text-xl font-black text-slate-950 font-display">Something went wrong</h1>
            <p className="mt-2 text-xs sm:text-sm text-slate-500">Could not load the review assistant. Please refresh.</p>
            <button
              onClick={() => window.location.reload()}
              className="mt-6 inline-flex items-center gap-2 rounded-full bg-slate-950 px-5 py-2.5 text-xs font-black text-white"
            >
              Reload Page
            </button>
          </div>
        )}
        {state.status === "ok" && (
          <AssistantView data={state.data} link={state.link} slug={slug ?? ""} />
        )}
      </div>

      {/* Powered by qrfolio footer badge */}
      <footer className="mt-10 text-center">
        <Link
          to="/"
          className="inline-flex items-center gap-2 rounded-full bg-white px-4 py-1.5 text-xs font-bold text-slate-700 border border-slate-200/90 shadow-2xs hover:bg-[#0e1424] hover:text-white transition-all duration-200 group"
        >
          <div className="flex h-4 w-4 items-center justify-center rounded-sm group-hover:scale-105 transition-transform">
            <QrfolioIconMark size={14} mode="squircle" />
          </div>
          <span>Powered by <strong className="font-extrabold tracking-tight">qrfolio</strong></span>
        </Link>
      </footer>
    </main>
  );
}

function AssistantView({
  data,
  link,
  slug,
}: {
  data: PublicProfileData;
  link: PublicLink;
  slug: string;
}) {
  const businessName = data.businessName;
  const category = link.reviewCategory || data.category || "Restaurant / Café";
  const availableAttributes = useMemo(
    () => shuffleArray(getCategoryAttributes(category)),
    [category]
  );
  const shuffledTemplateOrder = useMemo<Record<ReviewLanguage, number[]>>(
    () => ({
      English: getShuffledTemplateIndices(category, "English"),
      Hinglish: getShuffledTemplateIndices(category, "Hinglish"),
      Gujarati: getShuffledTemplateIndices(category, "Gujarati"),
      Hindi: getShuffledTemplateIndices(category, "Hindi"),
    }),
    [category]
  );

  const [selectedAttrs, setSelectedAttrs] = useState<string[]>([]);
  const [customHighlight, setCustomHighlight] = useState<string>("");
  const [betterFeedback, setBetterFeedback] = useState<string>("");
  const [language, setLanguage] = useState<ReviewLanguage>("English");

  const [draft, setDraft] = useState<string>("");
  const [prevTemplateIndex, setPrevTemplateIndex] = useState<number>(-1);
  const [suggestionCount, setSuggestionCount] = useState<number>(0);

  const [copied, setCopied] = useState<boolean>(false);
  const copyTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const draftDebounceRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const draftReqSeqRef = useRef<number>(0);
  const templateCursorRef = useRef<Record<ReviewLanguage, number>>({
    English: 0,
    Hinglish: 0,
    Gujarati: 0,
    Hindi: 0,
  });
  const shownDraftsRef = useRef<string[]>([]);

  useEffect(() => {
    return () => {
      if (copyTimerRef.current) {
        clearTimeout(copyTimerRef.current);
      }
      if (draftDebounceRef.current) {
        clearTimeout(draftDebounceRef.current);
      }
    };
  }, []);

  // Check if customer has selected at least one tag or typed a personal mention
  const hasInput = selectedAttrs.length > 0 || customHighlight.trim().length > 0;

  function recordShownDraft(text: string) {
    const clean = text.trim();
    if (!clean) return;
    if (!shownDraftsRef.current.includes(clean)) {
      shownDraftsRef.current = [...shownDraftsRef.current.slice(-19), clean];
    }
  }

  function getVisitTemplateIndex(lang: ReviewLanguage): number {
    const order = shuffledTemplateOrder[lang];
    if (!order || order.length === 0) return 0;
    const cursor = templateCursorRef.current[lang] ?? 0;
    return order[cursor % order.length];
  }

  // Helper to re-generate draft using visit-randomized template order and Gemini endpoint
  async function updateDraft(
    attrs: string[],
    highlight: string,
    prevIdx: number,
    lang: ReviewLanguage,
    options?: { advanceTemplate?: boolean; debounceRemote?: boolean }
  ) {
    if (draftDebounceRef.current) {
      clearTimeout(draftDebounceRef.current);
      draftDebounceRef.current = null;
    }

    if (attrs.length === 0 && !highlight.trim()) {
      draftReqSeqRef.current++;
      setDraft("");
      return;
    }

    if (options?.advanceTemplate) {
      templateCursorRef.current[lang] = (templateCursorRef.current[lang] ?? 0) + 1;
    }

    const chosenIndex = getVisitTemplateIndex(lang);
    const { draft: localDraft, templateIndex } = generateReviewDraft({
      businessName,
      category,
      selectedAttributes: attrs,
      customHighlight: highlight,
      previousIndex: prevIdx,
      templateIndex: chosenIndex,
      language: lang,
    });

    setDraft(localDraft);
    setPrevTemplateIndex(templateIndex);
    setCopied(false);

    if (options?.advanceTemplate) {
      recordShownDraft(localDraft);
    }

    const langKey =
      lang === "Hinglish"
        ? "hinglish"
        : lang === "Gujarati"
        ? "gujarati"
        : lang === "Hindi"
        ? "hindi"
        : "en";

    const reqSeq = ++draftReqSeqRef.current;

    const syncRemoteDraft = async () => {
      try {
        const res = await api.post<{ draft: string }>("/public/review-draft", {
          businessName,
          category,
          "city/area": data.location || "",
          profileId: data.profileId,
          slug,
          selectedTags: attrs,
          personalMention: highlight.trim(),
          improvementNote: betterFeedback.trim(),
          language: langKey,
          previousDrafts: shownDraftsRef.current,
          templateIndex: chosenIndex,
        });
        if (reqSeq !== draftReqSeqRef.current) return;
        if (res.data?.draft) {
          setDraft(res.data.draft);
          setCopied(false);
          if (options?.advanceTemplate) {
            recordShownDraft(res.data.draft);
          }
        }
      } catch {
        // Keep the locally generated randomized template draft
      }
    };

    if (options?.debounceRemote) {
      draftDebounceRef.current = setTimeout(() => {
        void syncRemoteDraft();
      }, 450);
    } else {
      await syncRemoteDraft();
    }
  }

  function handleLanguageChange(newLang: ReviewLanguage) {
    setLanguage(newLang);
    if (hasInput) {
      void updateDraft(selectedAttrs, customHighlight, prevTemplateIndex, newLang);
    }
  }

  function toggleAttribute(attr: string) {
    const updated = selectedAttrs.includes(attr)
      ? selectedAttrs.filter((a) => a !== attr)
      : [...selectedAttrs, attr];

    setSelectedAttrs(updated);
    if (updated.length > 0 || customHighlight.trim()) {
      void updateDraft(updated, customHighlight, prevTemplateIndex, language);
    } else {
      draftReqSeqRef.current++;
      setDraft("");
    }
  }

  function handleGenerateAnother() {
    if (!hasInput || suggestionCount >= 3) return;
    recordShownDraft(draft);
    setSuggestionCount((prev) => prev + 1);
    void updateDraft(selectedAttrs, customHighlight, prevTemplateIndex, language, {
      advanceTemplate: true,
    });
  }

  // Send feedback & language to server
  function sendFeedbackToServer() {
    api
      .post("/public/review-feedback", {
        slug,
        profileId: data.profileId,
        feedback: betterFeedback.trim(),
        language,
      })
      .catch((err) => {
        console.error("Feedback submit error:", err);
      });
  }

  function copyFallback(text: string): boolean {
    try {
      const textarea = document.createElement("textarea");
      textarea.value = text;
      textarea.style.position = "fixed";
      textarea.style.left = "-9999px";
      textarea.style.top = "-9999px";
      textarea.setAttribute("readonly", "");
      document.body.appendChild(textarea);
      textarea.focus();
      textarea.select();
      const successful = document.execCommand("copy");
      document.body.removeChild(textarea);
      return successful;
    } catch {
      return false;
    }
  }

  function handleCopyAndOpenGoogle() {
    const textToCopy = draft.trim();
    if (!textToCopy) return;

    // 1. Copy current text (with fallback)
    if (navigator.clipboard && window.isSecureContext) {
      navigator.clipboard.writeText(textToCopy).catch(() => {
        copyFallback(textToCopy);
      });
    } else {
      copyFallback(textToCopy);
    }

    // 2. Open business's Google review link synchronously in click handler
    const targetUrl = `${API_BASE}/go/${data.profileId}/${link.id}`;
    window.open(targetUrl, "_blank", "noopener,noreferrer");

    // Send feedback & language to server in background
    sendFeedbackToServer();

    // 3. Change button text to "Copied! Paste it in Google" for 3 seconds, then reset
    setCopied(true);
    if (copyTimerRef.current) {
      clearTimeout(copyTimerRef.current);
    }
    copyTimerRef.current = setTimeout(() => {
      setCopied(false);
    }, 3000);
  }

  return (
    <div className="space-y-5 animate-fade-in">
      {/* Top Navigation */}
      <div className="flex items-center justify-between">
        <Link
          to={`/p/${encodeURIComponent(slug)}`}
          className="inline-flex items-center gap-1.5 text-xs font-bold text-slate-700 hover:text-slate-950 transition-colors py-1 px-3 rounded-full bg-white border border-slate-200 shadow-2xs"
        >
          <ArrowLeft size={13} /> Back to {businessName}
        </Link>
        <span className="inline-flex items-center gap-1 text-[11px] font-bold uppercase tracking-wider text-slate-900 bg-[#d4f04d] px-3 py-1 rounded-full shadow-2xs">
          <Sparkles size={11} className="text-slate-950" /> Review Assistant
        </span>
      </div>

      {/* Business Header Card */}
      <div className="rounded-3xl border border-slate-200/90 bg-white p-6 shadow-xs text-center space-y-2.5">
        {data.logoUrl ? (
          <img
            src={data.logoUrl}
            alt={businessName}
            crossOrigin="anonymous"
            className="mx-auto h-16 w-16 rounded-full object-cover shadow-sm ring-2 ring-slate-100"
          />
        ) : (
          <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-slate-950 text-2xl font-black text-[#d4f04d] shadow-sm font-display">
            {businessName.charAt(0).toUpperCase()}
          </div>
        )}

        <div>
          <h1 className="font-display font-black text-xl sm:text-2xl text-slate-950 tracking-tight">
            {businessName}
          </h1>
          <div className="mt-1 flex items-center justify-center gap-2">
            <span className="inline-flex items-center gap-1 text-xs font-bold text-slate-600 bg-slate-100 px-3 py-0.5 rounded-full">
              <Sparkles size={11} className="text-[#d4f04d]" /> {category}
            </span>
          </div>
        </div>

        <div className="pt-2.5 border-t border-slate-100">
          <h2 className="text-base font-bold text-slate-950">Share your experience</h2>
          <p className="text-xs text-slate-500 mt-0.5 max-w-xs mx-auto">
            Pick what stood out and add details in your own words. Edit the draft before posting.
          </p>
        </div>
      </div>

      {/* Language Selector */}
      <div className="rounded-3xl border border-slate-200/90 bg-white p-4 shadow-xs">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
          <span className="text-[11px] font-bold uppercase tracking-wider text-slate-600 flex items-center gap-1.5">
            <Globe size={13} className="text-slate-500" /> Review Language
          </span>
          <div className="inline-flex flex-wrap gap-1 rounded-2xl bg-slate-100 p-1 border border-slate-200/70">
            {(["English", "Hinglish", "Gujarati", "Hindi"] as const).map((lang) => (
              <button
                key={lang}
                type="button"
                onClick={() => handleLanguageChange(lang)}
                className={`px-3 py-1 text-xs font-bold rounded-xl transition-all cursor-pointer ${
                  language === lang
                    ? "bg-slate-950 text-white shadow-2xs"
                    : "text-slate-600 hover:text-slate-950 hover:bg-white/60"
                }`}
              >
                {lang === "Gujarati" ? "ગુજરાતી" : lang === "Hindi" ? "हिंदी" : lang}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Experience Selection Buttons */}
      <div className="rounded-3xl border border-slate-200/90 bg-white p-5 shadow-xs space-y-3">
        <div className="flex items-center justify-between">
          <p className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
            What did you enjoy most?
          </p>
          {selectedAttrs.length > 0 && (
            <button
              onClick={() => {
                setSelectedAttrs([]);
                void updateDraft([], customHighlight, prevTemplateIndex, language);
              }}
              className="text-[11px] font-bold text-rose-600 hover:underline cursor-pointer"
            >
              Clear all
            </button>
          )}
        </div>

        <div className="flex flex-wrap gap-2">
          {availableAttributes.map((attr) => {
            const isSelected = selectedAttrs.includes(attr);
            return (
              <button
                key={attr}
                type="button"
                onClick={() => toggleAttribute(attr)}
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-bold transition-all duration-150 cursor-pointer ${
                  isSelected
                    ? "bg-slate-950 text-white shadow-xs scale-[1.02]"
                    : "bg-slate-100 text-slate-700 hover:bg-slate-200 border border-slate-200/60"
                }`}
              >
                {isSelected && <Check size={12} className="stroke-[3] text-[#d4f04d]" />}
                <span>{attr}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Optional Personal Note / Specific highlight */}
      <div className="rounded-3xl border border-slate-200/90 bg-white p-5 shadow-xs space-y-2.5">
        <div className="flex items-center justify-between">
          <label htmlFor="custom-highlight" className="text-[11px] font-bold uppercase tracking-wider text-slate-600 flex items-center gap-1.5">
            <Sparkles size={12} className="text-slate-950" />
            Add a personal mention <span className="text-[10px] lowercase font-normal text-slate-400">(optional)</span>
          </label>
          {customHighlight && (
            <button
              type="button"
              onClick={() => {
                setCustomHighlight("");
                void updateDraft(selectedAttrs, "", prevTemplateIndex, language);
              }}
              className="text-[11px] font-bold text-slate-400 hover:text-slate-600 cursor-pointer"
            >
              Clear
            </button>
          )}
        </div>
        <input
          id="custom-highlight"
          type="text"
          value={customHighlight}
          onChange={(e) => {
            const val = e.target.value;
            setCustomHighlight(val);
            if (val.trim() || selectedAttrs.length > 0) {
              void updateDraft(selectedAttrs, val, prevTemplateIndex, language, {
                debounceRemote: true,
              });
            } else {
              draftReqSeqRef.current++;
              setDraft("");
            }
          }}
          placeholder="e.g. cold brew coffee, hair spa, Indiranagar branch, Rahul's service..."
          className="w-full rounded-2xl border border-slate-200 bg-slate-50 px-4 py-2.5 text-xs text-slate-900 placeholder:text-slate-400 focus:border-slate-950 focus:outline-hidden focus:bg-white transition-colors"
        />
        <p className="text-[11px] text-slate-400">
          Specific details make your review more useful to others.
        </p>
      </div>

      {/* Optional Improvement Feedback Field */}
      <div className="rounded-3xl border border-slate-200/90 bg-white p-5 shadow-xs space-y-2.5">
        <label htmlFor="improvement-feedback" className="text-[11px] font-bold uppercase tracking-wider text-slate-600 flex items-center justify-between">
          <span>Anything that could be better?</span>
          <span className="text-[10px] lowercase font-normal text-slate-400">(optional)</span>
        </label>
        <textarea
          id="improvement-feedback"
          rows={2}
          value={betterFeedback}
          onChange={(e) => setBetterFeedback(e.target.value)}
          placeholder="Share private feedback directly with the owner..."
          className="w-full rounded-2xl border border-slate-200 bg-slate-50 p-3 text-xs text-slate-900 placeholder:text-slate-400 focus:border-slate-950 focus:outline-hidden focus:bg-white resize-y transition-colors"
        />
        <p className="text-[11px] text-slate-400">
          This feedback is shared directly with the owner and is not posted to Google.
        </p>
      </div>

      {/* Review Suggestion Card */}
      <div className="rounded-3xl border-2 border-slate-900 bg-white p-5 shadow-sm space-y-3">
        <div className="flex items-center justify-between">
          <span className="text-xs font-black uppercase tracking-wider text-slate-950 flex items-center gap-1.5">
            <Sparkles size={13} className="text-[#d4f04d]" /> Suggested draft
          </span>
        </div>

        {!hasInput ? (
          <div className="rounded-2xl border border-dashed border-slate-200 bg-slate-50 p-6 text-center text-xs sm:text-sm text-slate-500 font-medium">
            Pick what you liked or add a detail to get a draft.
          </div>
        ) : (
          <div className="space-y-2">
            <div className="relative">
              <textarea
                rows={5}
                value={draft}
                onChange={(e) => {
                  setDraft(e.target.value);
                  setCopied(false);
                }}
                placeholder="Your review draft will appear here..."
                className="w-full rounded-2xl border border-slate-200 bg-slate-50 p-3.5 text-xs sm:text-sm text-slate-900 leading-relaxed focus:border-slate-950 focus:outline-hidden focus:bg-white resize-y"
              />
            </div>
            <p className="text-[11px] text-slate-500">
              Edit this so it reflects your real experience. You post it from your own Google account.
            </p>
          </div>
        )}

        {/* Suggestion Action Row */}
        {hasInput && (
          <div className="space-y-2 pt-1 border-t border-slate-100">
            <div className="flex items-center justify-between">
              <button
                type="button"
                disabled={suggestionCount >= 3}
                onClick={handleGenerateAnother}
                className={`inline-flex items-center gap-1.5 rounded-full border px-3.5 py-1.5 text-xs font-bold transition-colors ${
                  suggestionCount >= 3
                    ? "border-slate-200 bg-slate-100 text-slate-400 cursor-not-allowed"
                    : "border-slate-200 bg-slate-50 text-slate-700 hover:bg-slate-100 hover:text-slate-950 cursor-pointer"
                }`}
              >
                <RotateCw size={13} className="text-slate-500" /> New Suggestion
              </button>
              <span className="text-[11px] text-slate-400 font-medium">
                Personalized for {businessName}
              </span>
            </div>

            {suggestionCount >= 3 && (
              <p className="text-xs text-amber-800 bg-amber-50 rounded-xl px-3 py-2 border border-amber-200 font-medium">
                Edit the draft above in your own words.
              </p>
            )}
          </div>
        )}
      </div>

      {/* Primary Action: Copy & open Google review */}
      <div className="rounded-3xl border-2 border-slate-900 bg-white p-5 shadow-sm space-y-3">
        <button
          type="button"
          disabled={!draft.trim()}
          onClick={handleCopyAndOpenGoogle}
          className={`w-full inline-flex items-center justify-center gap-2 rounded-full px-5 py-3.5 text-sm sm:text-base font-bold transition-all shadow-md ${
            !draft.trim()
              ? "bg-slate-200 text-slate-400 cursor-not-allowed shadow-none"
              : "bg-slate-950 text-white hover:bg-slate-900 active:scale-98 cursor-pointer group"
          }`}
        >
          {copied ? (
            <>
              <Check size={18} className="text-[#d4f04d]" />
              <span>Copied! Paste it in Google</span>
            </>
          ) : (
            <>
              <span>Copy & open Google review</span>
              <ExternalLink
                size={16}
                className={
                  !draft.trim()
                    ? "text-slate-400"
                    : "text-slate-400 group-hover:text-white transition-colors"
                }
              />
            </>
          )}
        </button>

        <p className="text-[11px] text-slate-500 text-center leading-relaxed">
          Your draft is copied. Paste it, adjust the stars, and post from your own Google account.
        </p>
      </div>
    </div>
  );
}

function AssistantSkeleton() {
  return (
    <div className="animate-pulse space-y-4 py-4" aria-label="Loading review assistant">
      <div className="h-6 w-32 rounded-full bg-slate-200" />
      <div className="h-44 rounded-3xl bg-white border border-slate-200" />
      <div className="h-32 rounded-3xl bg-white border border-slate-200" />
      <div className="h-48 rounded-3xl bg-white border border-slate-200" />
    </div>
  );
}
