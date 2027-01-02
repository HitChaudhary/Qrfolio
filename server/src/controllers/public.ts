import { Request, Response } from "express";
import { Types, isValidObjectId } from "mongoose";
import { BusinessProfile } from "../models/BusinessProfile";
import { IUser } from "../models/User";
import { Feedback } from "../models/Feedback";
import { ReviewDraft } from "../models/ReviewDraft";
import { generateDraftWithGemini } from "../services/geminiDraft";
import { SLUG_RE } from "../utils/slug";
import { recordClick, recordScan } from "../utils/stats";
import { serializeBusinessHours } from "../utils/businessHours";

const notAvailable = (res: Response, message = "This page is not available") =>
  res.status(404).json({ success: false, message });

// Public, unauthenticated. Returns ONLY what customers need to see.
export async function getPublicProfile(req: Request, res: Response) {
  const slug = String(req.params.slug ?? "").toLowerCase();
  if (slug.length > 40 || !SLUG_RE.test(slug)) return notAvailable(res);

  const biz = await BusinessProfile.findOne({ slug, isActive: true })
    .populate<{ userId: IUser }>("userId", "phone location")
    .select("businessName description category logoUrl links phone location businessHours userId");

  if (!biz) return notAvailable(res);

  // Analytics must never break the page
  recordScan(biz._id).catch((err) => console.error("[stats] scan failed:", (err as Error).message));

  // Never cache: a scan must always show the latest links.
  res.set("Cache-Control", "no-store");
  res.json({
    success: true,
    data: {
      profileId: String(biz._id),
      businessName: biz.businessName,
      description: biz.description,
      category: biz.category,
      logoUrl: biz.logoUrl,
      phone: biz.phone || biz.userId?.phone || "",
      location: biz.location || biz.userId?.location || "",
      businessHours: serializeBusinessHours(biz.businessHours),
      links: Array.from(biz.links)
        .filter((l) => l.isActive)
        .sort((a, b) => a.position - b.position)
        .map((l) => ({
          id: String(l._id),
          title: l.title,
          url: l.url,
          icon: l.icon,
          reviewCategory: l.reviewCategory || "",
          enableReviewAssistant: Boolean(l.enableReviewAssistant),
        })),
    },
  });
}

// Record the click, then redirect to the stored URL.
export async function goToLink(req: Request, res: Response) {
  const { profileId, linkId } = req.params;
  if (!isValidObjectId(profileId) || !isValidObjectId(linkId)) return notAvailable(res, "Link not available");

  const biz = await BusinessProfile.findOne({
    _id: new Types.ObjectId(profileId),
    isActive: true,
    "links._id": new Types.ObjectId(linkId),
  }).select("links");

  const link = biz ? biz.links.id(linkId) : null;
  if (!biz || !link || !link.isActive || !/^https?:\/\//i.test(link.url)) {
    return notAvailable(res, "Link not available");
  }

  recordClick(biz._id, link._id as Types.ObjectId).catch((err) =>
    console.error("[stats] click failed:", (err as Error).message)
  );

  res.set("Cache-Control", "no-store");
  res.redirect(302, link.url);
}

export async function submitReviewFeedback(req: Request, res: Response) {
  const { slug, profileId, feedback, language } = (req.body ?? {}) as {
    slug?: string;
    profileId?: string;
    feedback?: string;
    language?: string;
  };

  const cleanFeedback = typeof feedback === "string" ? feedback.trim().slice(0, 2000) : "";
  const cleanLang = typeof language === "string" ? language.trim().slice(0, 50) : "English";
  const cleanSlug = typeof slug === "string" ? slug.trim().toLowerCase().slice(0, 40) : "";

  let businessId: Types.ObjectId | undefined = undefined;
  if (profileId && isValidObjectId(profileId)) {
    businessId = new Types.ObjectId(profileId);
  } else if (cleanSlug) {
    const b = await BusinessProfile.findOne({ slug: cleanSlug }).select("_id");
    if (b) businessId = b._id;
  }

  if (cleanFeedback) {
    await Feedback.create({
      businessId,
      slug: cleanSlug,
      feedback: cleanFeedback,
      language: cleanLang,
    }).catch((err) => console.error("[feedback] save error:", (err as Error).message));
  }

  return res.json({ success: true, message: "Feedback recorded" });
}

export async function generateReviewDraftHandler(req: Request, res: Response) {
  const body = req.body ?? {};

  const businessName = String(body.businessName ?? "").trim();
  const category = String(body.category ?? "").trim();
  const cityArea = String(body["city/area"] ?? body.city ?? body.area ?? body.location ?? "").trim();

  const selectedTags = Array.isArray(body.selectedTags)
    ? body.selectedTags.map((t: unknown) => String(t).trim()).filter(Boolean)
    : [];
  const personalMention = typeof body.personalMention === "string" ? body.personalMention.trim() : "";
  const improvementNote = typeof body.improvementNote === "string" ? body.improvementNote.trim() : "";
  const templateIndex =
    typeof body.templateIndex === "number" && Number.isInteger(body.templateIndex) && body.templateIndex >= 0
      ? body.templateIndex
      : undefined;

  // REJECT the request with a 400 if selectedTags is empty and personalMention is empty.
  if (selectedTags.length === 0 && !personalMention) {
    return res.status(400).json({
      success: false,
      message: "At least one selected tag or a personal mention is required.",
    });
  }

  // Language: en | hinglish | gujarati | hindi
  let language = String(body.language ?? "en").trim().toLowerCase();
  if (language === "english") language = "en";
  if (!["en", "hinglish", "gujarati", "hindi"].includes(language)) {
    language = "en";
  }

  // Find businessId if available
  const profileId = body.profileId || body.businessId;
  const slug = typeof body.slug === "string" ? body.slug.trim().toLowerCase() : "";

  let businessId: Types.ObjectId | undefined = undefined;
  if (profileId && isValidObjectId(profileId)) {
    businessId = new Types.ObjectId(profileId);
  } else if (slug) {
    const b = await BusinessProfile.findOne({ slug }).select("_id");
    if (b) businessId = b._id;
  } else if (businessName) {
    const b = await BusinessProfile.findOne({ businessName }).select("_id");
    if (b) businessId = b._id;
  }

  // Fetch last 20 drafts for this business for similarity checking
  let previousDrafts: string[] = [];
  if (businessId) {
    const prevDocs = await ReviewDraft.find({ businessId })
      .sort({ createdAt: -1 })
      .limit(20)
      .select("text");
    previousDrafts = prevDocs.map((d) => d.text);
  }
  if (Array.isArray(body.previousDrafts)) {
    previousDrafts = [
      ...previousDrafts,
      ...body.previousDrafts.map((d: unknown) => String(d).trim()).filter(Boolean),
    ];
  }

  // Generate review draft with Gemini (with banned-phrase, sentence count, and Jaccard similarity post-processing)
  const { draft } = await generateDraftWithGemini({
    businessName,
    category,
    cityArea,
    selectedTags,
    personalMention,
    improvementNote,
    language,
    previousDrafts,
    templateIndex,
  });

  // Store each generated draft (businessId, text, timestamp) for future similarity checks
  if (businessId) {
    await ReviewDraft.create({
      businessId,
      slug,
      text: draft,
      createdAt: new Date(),
    }).catch((err) => console.error("[reviewDraft] save error:", (err as Error).message));
  }

  // Return { draft }
  return res.json({ draft });
}
