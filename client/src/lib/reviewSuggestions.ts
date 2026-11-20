export const BUSINESS_CATEGORIES = [
  "Restaurant / Café",
  "Salon / Beauty Parlour",
  "Clothing / Fashion Store",
  "Electronics Store",
  "Grocery / Retail Shop",
  "Gym / Fitness",
  "Hotel / Accommodation",
  "Coaching / Education",
  "Photography",
  "Healthcare",
  "Professional Services",
  "Other",
] as const;

export type BusinessCategory = (typeof BUSINESS_CATEGORIES)[number];

export const CATEGORY_ATTRIBUTES: Record<string, string[]> = {
  "Restaurant / Café": [
    "Food quality",
    "Service & hospitality",
    "Atmosphere & ambiance",
    "Value for money",
    "Cleanliness & hygiene",
    "Overall experience",
  ],
  "Salon / Beauty Parlour": [
    "Service quality",
    "Staff experience",
    "Cleanliness & hygiene",
    "Ambiance & comfort",
    "Punctuality & booking",
    "Overall experience",
  ],
  "Clothing / Fashion Store": [
    "Collection & variety",
    "Fitting & quality",
    "Store staff support",
    "Pricing & value",
    "Store ambiance",
    "Overall experience",
  ],
  "Electronics Store": [
    "Product availability",
    "Staff knowledge & guidance",
    "Pricing & deals",
    "Store service",
    "Billing & checkout",
    "Overall experience",
  ],
  "Grocery / Retail Shop": [
    "Freshness & stock",
    "Product variety",
    "Staff helpfulness",
    "Fast checkout",
    "Cleanliness & organization",
    "Overall experience",
  ],
  "Gym / Fitness": [
    "Equipment quality",
    "Trainer guidance",
    "Cleanliness & sanitation",
    "Workout atmosphere",
    "Facilities & space",
    "Overall experience",
  ],
  "Hotel / Accommodation": [
    "Room comfort & cleanliness",
    "Staff hospitality",
    "Location & accessibility",
    "Amenities & facilities",
    "Food & breakfast",
    "Overall experience",
  ],
  "Coaching / Education": [
    "Teaching quality",
    "Mentor guidance",
    "Study material & curriculum",
    "Learning environment",
    "Query resolution",
    "Overall experience",
  ],
  "Photography": [
    "Photo quality & creativity",
    "Professionalism & punctuality",
    "Comfort during shoot",
    "Editing & delivery time",
    "Communication",
    "Overall experience",
  ],
  "Healthcare": [
    "Doctor & staff attentiveness",
    "Hygiene & clinic standards",
    "Wait time & scheduling",
    "Clear explanations",
    "Care & professionalism",
    "Overall experience",
  ],
  "Professional Services": [
    "Work quality & expertise",
    "Timely delivery",
    "Clear communication",
    "Problem solving",
    "Professional conduct",
    "Overall experience",
  ],
  "Other": [
    "Service quality",
    "Customer support",
    "Punctuality & speed",
    "Value for money",
    "Communication",
    "Overall experience",
  ],
};

export function getCategoryAttributes(category: string): string[] {
  if (category && CATEGORY_ATTRIBUTES[category]) {
    return CATEGORY_ATTRIBUTES[category];
  }
  const matchedKey = Object.keys(CATEGORY_ATTRIBUTES).find((k) =>
    category.toLowerCase().includes(k.toLowerCase()) || k.toLowerCase().includes(category.toLowerCase())
  );
  return matchedKey ? CATEGORY_ATTRIBUTES[matchedKey] : CATEGORY_ATTRIBUTES["Other"];
}

function formatAttributesList(attrs: string[]): string {
  if (!attrs.length) return "";
  const cleaned = attrs.map((a) => a.toLowerCase());
  if (cleaned.length === 1) return cleaned[0];
  if (cleaned.length === 2) return `${cleaned[0]} and ${cleaned[1]}`;
  return `${cleaned.slice(0, -1).join(", ")}, and ${cleaned[cleaned.length - 1]}`;
}

export interface CategorySeoInfo {
  singular: string;
  plural: string;
  localQuery: string;
  highlightTerm: string;
}

export const CATEGORY_SEO_INFO: Record<string, CategorySeoInfo> = {
  "Restaurant / Café": {
    singular: "cafe & restaurant",
    plural: "cafes & restaurants",
    localQuery: "cafes and dining spots in the area",
    highlightTerm: "food and drinks",
  },
  "Salon / Beauty Parlour": {
    singular: "salon",
    plural: "hair & beauty salons",
    localQuery: "salons and parlours in town",
    highlightTerm: "styling and beauty care",
  },
  "Clothing / Fashion Store": {
    singular: "clothing store",
    plural: "fashion & clothing stores",
    localQuery: "clothing stores around here",
    highlightTerm: "outfits and collections",
  },
  "Electronics Store": {
    singular: "electronics store",
    plural: "electronics & gadget shops",
    localQuery: "electronics stores in the area",
    highlightTerm: "gadgets and electronics",
  },
  "Grocery / Retail Shop": {
    singular: "grocery store",
    plural: "grocery & retail shops",
    localQuery: "grocery stores in town",
    highlightTerm: "daily essentials and groceries",
  },
  "Gym / Fitness": {
    singular: "gym",
    plural: "gyms & fitness centers",
    localQuery: "fitness gyms in the area",
    highlightTerm: "workouts and fitness training",
  },
  "Hotel / Accommodation": {
    singular: "hotel",
    plural: "hotels & places to stay",
    localQuery: "places to stay and hotels in the city",
    highlightTerm: "rooms and hospitality",
  },
  "Coaching / Education": {
    singular: "coaching institute",
    plural: "coaching & learning institutes",
    localQuery: "education and coaching centers in town",
    highlightTerm: "classes and exam mentoring",
  },
  "Photography": {
    singular: "photo studio",
    plural: "photographers & studios",
    localQuery: "photographers in the area",
    highlightTerm: "photoshoots and creative photography",
  },
  "Healthcare": {
    singular: "clinic",
    plural: "clinics & healthcare centers",
    localQuery: "healthcare clinics in town",
    highlightTerm: "care and medical guidance",
  },
  "Professional Services": {
    singular: "service provider",
    plural: "professional service firms",
    localQuery: "professional services in the area",
    highlightTerm: "expert service and support",
  },
  "Other": {
    singular: "business",
    plural: "spots",
    localQuery: "local places in town",
    highlightTerm: "service and customer care",
  },
};

export function getCategorySeoInfo(category: string): CategorySeoInfo {
  if (category && CATEGORY_SEO_INFO[category]) {
    return CATEGORY_SEO_INFO[category];
  }
  const cleanCat = (category || "").trim();
  const matchedKey = Object.keys(CATEGORY_SEO_INFO).find(
    (k) =>
      cleanCat.toLowerCase().includes(k.toLowerCase()) ||
      k.toLowerCase().includes(cleanCat.toLowerCase())
  );
  if (matchedKey) {
    return CATEGORY_SEO_INFO[matchedKey];
  }
  if (cleanCat && cleanCat.toLowerCase() !== "other") {
    const lower = cleanCat.toLowerCase();
    return {
      singular: lower,
      plural: `${lower} places`,
      localQuery: `${lower} spots in the area`,
      highlightTerm: `${lower} service`,
    };
  }
  return CATEGORY_SEO_INFO["Other"];
}

export type ReviewLanguage = "English" | "Hinglish" | "Gujarati" | "Hindi";

function formatCustomHighlight(custom?: string, lang: ReviewLanguage = "English"): string {
  if (!custom || !custom.trim()) return "";
  const cleaned = custom.trim().replace(/^[,.\s]+|[,.\s]+$/g, "");
  if (!cleaned) return "";

  if (lang === "Hinglish") {
    return `Khaaskar ${cleaned} sach me kaafi accha laga! `;
  }
  if (lang === "Gujarati") {
    return `ખાસ કરીને ${cleaned} ખૂબ જ સરસ રહ્યું! `;
  }
  if (lang === "Hindi") {
    return `विशेष रूप से ${cleaned} वास्तव में बहुत बढ़िया था! `;
  }
  return `Special mention for the ${cleaned}—loved it! `;
}

export interface TemplateOptions {
  businessName: string;
  category: string;
  selectedAttributes: string[];
  customHighlight?: string;
  previousIndex?: number;
  language?: ReviewLanguage;
}

// English templates (Strictly NO mentions of 5 stars)
const EN_TEMPLATES: ((n: string, f: string, a1: string, rest: string, seo: CategorySeoInfo, extra: string) => string)[] = [
  (n, f, _a1, _rest, seo, extra) =>
    `Honestly one of the best ${seo.plural} in town! Visited ${n} today and the ${f} was top tier. Super courteous team, great ambiance, and prompt service. ${extra}Highly recommend to anyone in the area!`,
  (n, _f, a1, rest, seo, extra) =>
    rest
      ? `If you're looking for a great ${seo.singular} in the area, ${n} is definitely the place to go. The ${a1} really stood out, and the ${rest} made the visit even better. Friendly staff and excellent service. ${extra}Definitely worth visiting!`
      : `If you're looking for a great ${seo.singular} in the area, ${n} is definitely the place to go. The ${a1} really stood out. Friendly staff and excellent service. ${extra}Definitely worth visiting!`,
  (n, f, _a1, _rest, seo, extra) =>
    `Came by ${n} and was thoroughly impressed. By far one of the top ${seo.localQuery}. What really stood out was the ${f}—everything was clean, well managed, and great value. ${extra}Will definitely be coming back again soon!`,
  (n, f, _a1, _rest, seo, extra) =>
    `Such an awesome experience at ${n}! Special shoutout for the ${f}—it definitely set a high benchmark. Easily one of the best ${seo.plural} around here. Super friendly people and fast service. ${extra}10/10 recommended!`,
  (n, _f, a1, rest, seo, extra) =>
    rest
      ? `Stopped by ${n} and had a genuinely fantastic time. Loved the ${a1}, and the team really delivered on the ${rest}. Easily one of the most reliable ${seo.plural} in the neighborhood. ${extra}Keep up the great work!`
      : `Stopped by ${n} and had a genuinely fantastic time. The ${a1} was totally on point and the hospitality was excellent. Easily one of the most reliable ${seo.plural} in the neighborhood. ${extra}Keep up the great work!`,
  (n, f, _a1, _rest, seo, extra) =>
    `One of the best ${seo.plural} in town without question! The ${f} at ${n} was consistently top quality. Super helpful team, welcoming vibe, and great attention to detail. ${extra}A solid recommendation in the area!`,
];

// Hinglish templates
const HINGLISH_TEMPLATES: ((n: string, f: string, a1: string, rest: string, seo: CategorySeoInfo, extra: string) => string)[] = [
  (n, f, _a1, _rest, _seo, extra) =>
    `Bahut hi badhiya experience raha ${n} me! Yaha ki ${f} sach me lajawab thi. Staff ka nature bhi kaafi polite aur helpful hai. ${extra}Jarur visit karein, highly recommended!`,
  (n, _f, a1, rest, _seo, extra) =>
    rest
      ? `Agar aap ek acchi jagah dhundh rahe hain toh ${n} best option hai. Yaha ka ${a1} sach me standout tha aur ${rest} bhi kaafi accha raha. ${extra}Total value for money experience!`
      : `Agar aap ek acchi jagah dhundh rahe hain toh ${n} best option hai. Yaha ka ${a1} sach me standout tha. Hospitality bahut acchi hai. ${extra}Total value for money experience!`,
  (n, f, _a1, _rest, _seo, extra) =>
    `${n} me visit karke kaafi maza aaya. Cleanliness, timely service aur ${f} sab kuch best tha. ${extra}Definitely friends aur family ke sath wapas aayenge!`,
  (n, f, _a1, _rest, _seo, extra) =>
    `First time ${n} gaye the aur sach me expect se bhi behtar laga. ${f} was totally on point. Super fast service and courteous team. ${extra}Must visit place!`,
];

// Gujarati templates
const GUJARATI_TEMPLATES: ((n: string, f: string, a1: string, rest: string, seo: CategorySeoInfo, extra: string) => string)[] = [
  (n, f, _a1, _rest, _seo, extra) =>
    `${n} ની મુલાકાત ખૂબ જ સરસ રહી! ખાસ કરીને અહીંની ${f} એકદમ શ્રેષ્ઠ હતી. સ્ટાફ ખૂબ જ નમ્ર અને મદદગાર છે. ${extra}ચોક્કસ મુલાકાત લેવા જેવી ઉત્તમ જગ્યા છે!`,
  (n, _f, a1, rest, _seo, extra) =>
    rest
      ? `જો તમે કોઈ ઉત્તમ જગ્યા શોધી રહ્યા હોવ, તો ${n} શ્રેષ્ઠ વિકલ્પ છે. અહીંનું ${a1} અને ${rest} બંને ખૂબ જ ગમ્યા. ${extra}પૈસા વસૂલ અનુભવ રહ્યો. ખૂબ ખૂબ ભલામણ!`
      : `જો તમે કોઈ ઉત્તમ જગ્યા શોધી રહ્યા હોવ, તો ${n} શ્રેષ્ઠ વિકલ્પ છે. અહીંનું ${a1} ખરેખર બહુ સરસ હતું. ${extra}પૈસા વસૂલ અનુભવ રહ્યો. ખૂબ ખૂબ ભલામણ!`,
  (n, f, _a1, _rest, _seo, extra) =>
    `${n} ખાતેનો અમારો અનુભવ ઘણો ઉત્તમ રહ્યો. અહીંની સુવિધા, સ્વચ્છતા અને ${f} બધું જ સરસ હતું. ${extra}ચોક્કસ ફરીથી મુલાકાત લઈશું!`,
];

// Hindi templates
const HINDI_TEMPLATES: ((n: string, f: string, a1: string, rest: string, seo: CategorySeoInfo, extra: string) => string)[] = [
  (n, f, _a1, _rest, _seo, extra) =>
    `${n} में बहुत ही शानदार अनुभव रहा! विशेष रूप से यहाँ की ${f} बेहद सराहनीय थी। स्टाफ का व्यवहार बहुत विनम्र और सेवा उत्तम थी। ${extra}अवश्य पधारें, अत्यधिक अनुशंसित!`,
  (n, _f, a1, rest, _seo, extra) =>
    rest
      ? `यदि आप एक बेहतरीन जगह की तलाश में हैं, तो ${n} सबसे उपयुक्त विकल्प है। यहाँ की ${a1} और ${rest} दोनों बहुत अच्छी लगीं। ${extra}पूरा पैसा वसूल अनुभव रहा!`
      : `यदि आप एक बेहतरीन जगह की तलाश में हैं, तो ${n} सबसे उपयुक्त विकल्प है। यहाँ की ${a1} वास्तव में बहुत अच्छी लगी। ${extra}पूरा पैसा वसूल अनुभव रहा!`,
  (n, f, _a1, _rest, _seo, extra) =>
    `${n} में आकर बहुत खुशी हुई। यहाँ का माहौल, स्वच्छता और ${f} सभी कुछ बहुत बढ़िया था। ${extra}मित्रों और परिवार के साथ जाने के लिए एक उत्तम स्थान!`,
];

export function generateReviewDraft(options: TemplateOptions): { draft: string; templateIndex: number } {
  const name = options.businessName.trim() || "this business";
  const attrs = options.selectedAttributes;
  const prev = options.previousIndex ?? -1;
  const lang = options.language || "English";
  const seo = getCategorySeoInfo(options.category);
  const extra = formatCustomHighlight(options.customHighlight, lang);

  // If no attributes selected, use the custom highlight or fallback note
  const formatted = attrs.length > 0 ? formatAttributesList(attrs) : (options.customHighlight?.trim() || "overall experience");
  const firstAttr = attrs.length > 0 ? attrs[0].toLowerCase() : formatted;
  const restAttrs = attrs.length > 1 ? formatAttributesList(attrs.slice(1)) : "";

  let templateList = EN_TEMPLATES;
  if (lang === "Hinglish") templateList = HINGLISH_TEMPLATES;
  else if (lang === "Gujarati") templateList = GUJARATI_TEMPLATES;
  else if (lang === "Hindi") templateList = HINDI_TEMPLATES;

  const total = templateList.length;
  let nextIndex = Math.floor(Math.random() * total);
  if (nextIndex === prev && total > 1) {
    nextIndex = (nextIndex + 1) % total;
  }

  const draft = templateList[nextIndex](name, formatted, firstAttr, restAttrs, seo, extra);
  return { draft, templateIndex: nextIndex };
}
