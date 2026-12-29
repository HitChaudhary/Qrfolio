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
    "Food Quality",
    "Taste",
    "Staff Behaviour",
    "Service Speed",
    "Ambience",
    "Cleanliness",
    "Pricing",
    "Food Presentation",
    "Menu Variety",
    "Overall Experience",
  ],
  "Salon / Beauty Parlour": [
    "Service quality",
    "Staff experience",
    "Cleanliness & hygiene",
    "Ambiance & comfort",
    "Punctuality & booking",
    "Hair & styling finish",
    "Product quality",
    "Consultation",
    "Pricing & value",
    "Overall experience",
  ],
  "Clothing / Fashion Store": [
    "Product Quality",
    "Fabric Quality",
    "Collection Variety",
    "Staff Assistance",
    "Fitting Experience",
    "Pricing",
    "Store Ambience",
    "Latest Trends",
    "Product Availability",
    "Overall Shopping Experience",
  ],
  "Electronics Store": [
    "Product availability",
    "Staff knowledge & guidance",
    "Pricing & deals",
    "Store service",
    "Billing & checkout",
    "Product authenticity",
    "Live demo & explanation",
    "Warranty support",
    "Store ambiance",
    "Overall experience",
  ],
  "Grocery / Retail Shop": [
    "Freshness & stock",
    "Product variety",
    "Staff helpfulness",
    "Fast checkout",
    "Cleanliness & organization",
    "Pricing & offers",
    "Packaging quality",
    "Store layout",
    "Daily essentials stock",
    "Overall experience",
  ],
  "Gym / Fitness": [
    "Equipment quality",
    "Trainer guidance",
    "Cleanliness & sanitation",
    "Workout atmosphere",
    "Facilities & space",
    "Safety & maintenance",
    "Membership value",
    "Crowd management",
    "Ventilation & hygiene",
    "Overall experience",
  ],
  "Hotel / Accommodation": [
    "Room Cleanliness",
    "Staff Hospitality",
    "Room Comfort",
    "Food Quality",
    "Check-in Experience",
    "Hotel Facilities",
    "Location",
    "Room Service",
    "Maintenance",
    "Overall Stay",
  ],
  "Coaching / Education": [
    "Teaching quality",
    "Mentor guidance",
    "Study material & curriculum",
    "Learning environment",
    "Query resolution",
    "Batch focus & attention",
    "Test & feedback system",
    "Course structure",
    "Fee value",
    "Overall experience",
  ],
  "Photography": [
    "Photo quality & creativity",
    "Professionalism & punctuality",
    "Comfort during shoot",
    "Editing & delivery time",
    "Communication",
    "Posing & angle guidance",
    "Lighting & setup",
    "Package value",
    "Final print / album quality",
    "Overall experience",
  ],
  "Healthcare": [
    "Doctor & staff attentiveness",
    "Hygiene & clinic standards",
    "Wait time & scheduling",
    "Clear explanations",
    "Care & professionalism",
    "Diagnosis & guidance",
    "Appointment process",
    "Clean waiting area",
    "Follow-up support",
    "Overall experience",
  ],
  "Professional Services": [
    "Work quality & expertise",
    "Timely delivery",
    "Clear communication",
    "Problem solving",
    "Professional conduct",
    "Process transparency",
    "Responsiveness",
    "Attention to detail",
    "Pricing & value",
    "Overall experience",
  ],
  "Other": [
    "Service quality",
    "Customer support",
    "Staff behaviour",
    "Punctuality & speed",
    "Cleanliness",
    "Value for money",
    "Communication",
    "Work / product quality",
    "Convenience",
    "Overall experience",
  ],
};

export function resolveCategoryKey(category: string): BusinessCategory {
  const clean = (category || "").trim();
  if (!clean) return "Other";

  const exact = BUSINESS_CATEGORIES.find((k) => k === clean);
  if (exact) return exact;

  const lower = clean.toLowerCase();
  if (
    lower.includes("cafe") ||
    lower.includes("café") ||
    lower.includes("restaurant") ||
    lower.includes("dining") ||
    lower.includes("food") ||
    lower.includes("bakery")
  ) {
    return "Restaurant / Café";
  }
  if (
    lower.includes("clothing") ||
    lower.includes("fashion") ||
    lower.includes("apparel") ||
    lower.includes("boutique") ||
    lower.includes("garment")
  ) {
    return "Clothing / Fashion Store";
  }
  if (
    lower.includes("hotel") ||
    lower.includes("accommodation") ||
    lower.includes("resort") ||
    lower.includes("stay") ||
    lower.includes("lodge")
  ) {
    return "Hotel / Accommodation";
  }

  const matchedKey = BUSINESS_CATEGORIES.find(
    (k) => lower.includes(k.toLowerCase()) || k.toLowerCase().includes(lower)
  );
  return matchedKey ?? "Other";
}

export function getCategoryAttributes(category: string): string[] {
  if (category && CATEGORY_ATTRIBUTES[category]) {
    return [...CATEGORY_ATTRIBUTES[category]];
  }
  const resolved = resolveCategoryKey(category);
  return [...(CATEGORY_ATTRIBUTES[resolved] ?? CATEGORY_ATTRIBUTES["Other"])];
}

export function shuffleArray<T>(items: readonly T[]): T[] {
  const copy = [...items];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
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
  const resolved = resolveCategoryKey(cleanCat);
  if (resolved !== "Other" || !cleanCat || cleanCat.toLowerCase() === "other") {
    return CATEGORY_SEO_INFO[resolved];
  }
  const lower = cleanCat.toLowerCase();
  return {
    singular: lower,
    plural: `${lower} places`,
    localQuery: `${lower} spots in the area`,
    highlightTerm: `${lower} service`,
  };
}

export type ReviewLanguage = "English" | "Hinglish" | "Gujarati" | "Hindi";

function formatCustomHighlight(custom?: string, lang: ReviewLanguage = "English"): string {
  if (!custom || !custom.trim()) return "";
  const cleaned = custom.trim().replace(/^[,.\s]+|[,.\s]+$/g, "");
  if (!cleaned) return "";

  if (lang === "Hinglish") {
    return `Khaaskar ${cleaned} sach me kaafi accha laga. `;
  }
  if (lang === "Gujarati") {
    return `ખાસ કરીને ${cleaned} ખૂબ જ સરસ રહ્યું. `;
  }
  if (lang === "Hindi") {
    return `विशेष रूप से ${cleaned} वास्तव में बहुत बढ़िया था। `;
  }
  return `Really enjoyed the ${cleaned} as well. `;
}

export interface TemplateOptions {
  businessName: string;
  category: string;
  selectedAttributes: string[];
  customHighlight?: string;
  previousIndex?: number;
  templateIndex?: number;
  language?: ReviewLanguage;
}

export type ReviewTemplateFn = (
  n: string,
  f: string,
  a1: string,
  rest: string,
  seo: CategorySeoInfo,
  extra: string
) => string;

// ============================================================================
// 1. CAFE / RESTAURANT TEMPLATE COLLECTION (50 EN + 4 Hinglish + 3 GU + 3 HI)
// ============================================================================
export const CAFE_RESTAURANT_EN_TEMPLATES: ReviewTemplateFn[] = [
  (n, f, _a1, _rest, _seo, extra) =>
    `Had a lovely meal at ${n} today. I really appreciated the ${f}. ${extra}Would gladly dine here again.`,
  (n, f, _a1, _rest, _seo, extra) =>
    `Stopped by ${n} with friends and enjoyed our time. The ${f} made the visit memorable. ${extra}Glad we picked this place.`,
  (n, f, _a1, _rest, _seo, extra) =>
    `My visit to ${n} was refreshing and satisfying. Everything about the ${f} felt well taken care of. ${extra}A pleasant dining spot.`,
  (n, _f, a1, rest, _seo, extra) =>
    rest
      ? `Went to ${n} for a quick bite and stayed longer than planned. Loved the ${a1}, and the ${rest} rounded off the meal nicely. ${extra}`
      : `Went to ${n} for a quick bite and had a relaxing break. The ${a1} made the meal very enjoyable. ${extra}`,
  (n, f, _a1, _rest, _seo, extra) =>
    `Clean seating, warm hospitality, and great flavors at ${n}. Especially liked the ${f} during our dinner. ${extra}`,
  (n, f, _a1, _rest, _seo, extra) =>
    `Visited ${n} over the weekend and left happy. The ${f} stood out right from the first course. ${extra}Worth stopping by.`,
  (n, f, _a1, _rest, _seo, extra) =>
    `Tried ${n} for the first time after hearing about it. Really liked the ${f} and how comfortable the seating felt. ${extra}`,
  (n, _f, a1, rest, _seo, extra) =>
    rest
      ? `Dined at ${n} with family and everyone found something they liked. Highlights for us were the ${a1} along with ${rest}. ${extra}`
      : `Dined at ${n} with family and everyone had a good meal. The ${a1} stood out clearly for all of us. ${extra}`,
  (n, f, _a1, _rest, _seo, extra) =>
    `Came into ${n} for lunch and had a smooth experience. The kitchen and serving team nailed the ${f}. ${extra}`,
  (n, f, _a1, _rest, _seo, extra) =>
    `Great place to unwind over good food at ${n}. We were impressed by the ${f} throughout our meal. ${extra}`,
  (n, f, _a1, _rest, _seo, extra) =>
    `Enjoyed a calm evening meal at ${n}. Noticed how consistent the ${f} remained even during busy hours. ${extra}`,
  (n, _f, a1, rest, _seo, extra) =>
    rest
      ? `Ordered a few dishes at ${n} and shared everything at the table. Both ${a1} and ${rest} made it a fulfilling meal. ${extra}`
      : `Ordered a meal at ${n} and enjoyed every bit of it. The ${a1} really came through nicely. ${extra}`,
  (n, f, _a1, _rest, _seo, extra) =>
    `Dropped into ${n} for an afternoon coffee and snack. Happy with the ${f} and polite table service. ${extra}`,
  (n, f, _a1, _rest, _seo, extra) =>
    `The atmosphere at ${n} felt inviting as soon as we walked in. We particularly noticed the ${f}. ${extra}Will visit again.`,
  (n, f, _a1, _rest, _seo, extra) =>
    `Freshly prepared dishes and attentive servers made ${n} a good choice for dinner. Really pleased with the ${f}. ${extra}`,
  (n, _f, a1, rest, _seo, extra) =>
    rest
      ? `Grabbed dinner at ${n} after work. Really liked the ${a1}, while the ${rest} kept things effortless. ${extra}`
      : `Grabbed dinner at ${n} after work. The ${a1} made it a very easy and pleasant evening. ${extra}`,
  (n, f, _a1, _rest, _seo, extra) =>
    `Portions were satisfying and prices felt fair at ${n}. What stood out most to me was the ${f}. ${extra}`,
  (n, f, _a1, _rest, _seo, extra) =>
    `Spent an hour catching up with a friend at ${n}. Enjoyed the ${f} and never felt rushed by the staff. ${extra}`,
  (n, f, _a1, _rest, _seo, extra) =>
    `Everything arrived hot and fresh to our table at ${n}. Our group especially appreciated the ${f}. ${extra}`,
  (n, _f, a1, rest, _seo, extra) =>
    rest
      ? `First time eating at ${n} and it felt very welcoming. Between the ${a1} and ${rest}, there was nothing to complain about. ${extra}`
      : `First time eating at ${n} and it felt very welcoming. The ${a1} gave us a great impression. ${extra}`,
  (n, f, _a1, _rest, _seo, extra) =>
    `Nice spot for a relaxed breakfast or brunch at ${n}. The ${f} made our morning start on a good note. ${extra}`,
  (n, f, _a1, _rest, _seo, extra) =>
    `I come to ${n} whenever I want dependable food without fuss. Once again happy with the ${f}. ${extra}`,
  (n, f, _a1, _rest, _seo, extra) =>
    `Well-balanced flavors and neat table setup at ${n}. Really appreciated the ${f} during our visit. ${extra}`,
  (n, _f, a1, rest, _seo, extra) =>
    rest
      ? `The menu at ${n} had plenty of tempting options. We were especially pleased with the ${a1} and ${rest}. ${extra}`
      : `The menu at ${n} had plenty of appealing choices. I was especially pleased with the ${a1}. ${extra}`,
  (n, f, _a1, _rest, _seo, extra) =>
    `Stopped at ${n} for a light snack and ended up ordering more. The ${f} really won us over. ${extra}`,
  (n, f, _a1, _rest, _seo, extra) =>
    `Dining at ${n} felt comfortable and unhurried. Big thumbs up for the ${f}. ${extra}Looking forward to returning.`,
  (n, f, _a1, _rest, _seo, extra) =>
    `Our table was served promptly and with a smile at ${n}. We particularly enjoyed the ${f}. ${extra}`,
  (n, _f, a1, rest, _seo, extra) =>
    rest
      ? `Celebrated a small family outing at ${n}. Everyone commented positively on the ${a1} as well as the ${rest}. ${extra}`
      : `Celebrated a small family outing at ${n}. Everyone at the table appreciated the ${a1}. ${extra}`,
  (n, f, _a1, _rest, _seo, extra) =>
    `Good hygiene and tasty food make ${n} easy to recommend to friends. The ${f} stood out clearly today. ${extra}`,
  (n, f, _a1, _rest, _seo, extra) =>
    `Dropped by ${n} on a busy evening and still got seated quickly. Pleased with the ${f} throughout our meal. ${extra}`,
  (n, f, _a1, _rest, _seo, extra) =>
    `Loved the cozy vibe inside ${n}. Everything from the ${f} to the checkout process felt smooth. ${extra}`,
  (n, _f, a1, rest, _seo, extra) =>
    rest
      ? `Tried a couple of house specials at ${n}. The ${a1} was great, and the ${rest} completed the experience nicely. ${extra}`
      : `Tried a house special at ${n} today. The ${a1} made it a very satisfying stop. ${extra}`,
  (n, f, _a1, _rest, _seo, extra) =>
    `Came to ${n} looking for a quiet place to eat and work. Really liked the ${f} and steady service. ${extra}`,
  (n, f, _a1, _rest, _seo, extra) =>
    `Neat presentation and authentic taste at ${n}. Our whole group liked the ${f}. ${extra}Happy to come back.`,
  (n, f, _a1, _rest, _seo, extra) =>
    `Everything on the table tasted freshly made at ${n}. Standout parts of the visit were the ${f}. ${extra}`,
  (n, _f, a1, rest, _seo, extra) =>
    rest
      ? `Enjoyed a late lunch at ${n} today. Not only was I impressed by the ${a1}, but the ${rest} also stood out. ${extra}`
      : `Enjoyed a late lunch at ${n} today. I was genuinely impressed by the ${a1}. ${extra}`,
  (n, f, _a1, _rest, _seo, extra) =>
    `Friendly faces behind the counter and well-maintained dining tables at ${n}. Really enjoyed the ${f}. ${extra}`,
  (n, f, _a1, _rest, _seo, extra) =>
    `Tried ${n} for dinner with colleagues and everyone enjoyed their dishes. The ${f} deserves a special mention. ${extra}`,
  (n, f, _a1, _rest, _seo, extra) =>
    `Great value for the portion sizes served at ${n}. Particularly happy with the ${f}. ${extra}`,
  (n, _f, a1, rest, _seo, extra) =>
    rest
      ? `Walked into ${n} just for drinks and stayed for food too. Loved the ${a1} and appreciated the ${rest}. ${extra}`
      : `Walked into ${n} for a quick drink and had a lovely pause. Loved the ${a1}. ${extra}`,
  (n, f, _a1, _rest, _seo, extra) =>
    `Clean restrooms, tidy tables, and tasty plates at ${n}. The ${f} made it a stress-free dinner. ${extra}`,
  (n, f, _a1, _rest, _seo, extra) =>
    `The staff at ${n} checked on our table politely without hovering. Plus, we really liked the ${f}. ${extra}`,
  (n, f, _a1, _rest, _seo, extra) =>
    `Visited ${n} with out-of-town guests and felt proud of the choice. Everyone praised the ${f}. ${extra}`,
  (n, _f, a1, rest, _seo, extra) =>
    rest
      ? `Nice mix of classic and new items on the menu at ${n}. The ${a1} and ${rest} made our evening enjoyable. ${extra}`
      : `Nice menu choices and comfortable seating at ${n}. The ${a1} made our evening enjoyable. ${extra}`,
  (n, f, _a1, _rest, _seo, extra) =>
    `Quick order turnaround and pleasant background music at ${n}. Very satisfied with the ${f}. ${extra}`,
  (n, f, _a1, _rest, _seo, extra) =>
    `Had a comforting meal at ${n} after a long day. I especially noticed the ${f}. ${extra}Will drop in again.`,
  (n, f, _a1, _rest, _seo, extra) =>
    `From ordering to paying the bill, everything at ${n} ran smoothly. Happy with the ${f}. ${extra}`,
  (n, _f, a1, rest, _seo, extra) =>
    rest
      ? `Been to ${n} a few times now and it stays consistent. Today the ${a1} along with ${rest} stood out again. ${extra}`
      : `Been to ${n} a few times now and it stays consistent. Today the ${a1} stood out again. ${extra}`,
  (n, f, _a1, _rest, _seo, extra) =>
    `Good food served with genuine warmth at ${n}. We left appreciating the ${f}. ${extra}`,
  (n, f, _a1, _rest, _seo, extra) =>
    `Really enjoyed the calm dining vibe and flavors at ${n}. Thankful for the ${f}. ${extra}See you again soon.`,
];

export const CAFE_RESTAURANT_HINGLISH_TEMPLATES: ReviewTemplateFn[] = [
  (n, f, _a1, _rest, _seo, extra) =>
    `${n} me khana aur time dono kaafi accha raha. Yaha ki ${f} sach me pasand aayi. ${extra}Friends aur family ke sath dubara jarur aayenge.`,
  (n, _f, a1, rest, _seo, extra) =>
    rest
      ? `Aaj ${n} me lunch ke liye gaye the aur kaafi accha laga. Khaaskar ${a1} aur ${rest} dono badhiya the. ${extra}`
      : `Aaj ${n} me lunch ke liye gaye the aur kaafi accha laga. Yaha ka ${a1} bahut pasand aaya. ${extra}`,
  (n, f, _a1, _rest, _seo, extra) =>
    `${n} ka seating aur mahaul kaafi comfortable hai. Order time par aaya aur ${f} bhi acchi lagi. ${extra}Badhiya dining experience raha.`,
  (n, f, _a1, _rest, _seo, extra) =>
    `Evening snacks aur chai/coffee ke liye ${n} kaafi sahi jagah hai. Staff polite hai aur ${f} kaafi acchi thi. ${extra}`,
];

export const CAFE_RESTAURANT_GUJARATI_TEMPLATES: ReviewTemplateFn[] = [
  (n, f, _a1, _rest, _seo, extra) =>
    `${n} ખાતે જમવાનો અનુભવ ખૂબ જ સરસ રહ્યો. અહીંની ${f} ખાસ ગમી. ${extra}પરિવાર સાથે ફરીથી જરૂર આવીશું.`,
  (n, _f, a1, rest, _seo, extra) =>
    rest
      ? `આજે ${n} ની મુલાકાત લીધી હતી અને ભોજન ખૂબ ગમ્યું. અહીંનું ${a1} અને ${rest} બંને સરસ હતા. ${extra}`
      : `આજે ${n} ની મુલાકાત લીધી હતી અને ભોજન ખૂબ ગમ્યું. અહીંનું ${a1} ખાસ સરસ હતું. ${extra}`,
  (n, f, _a1, _rest, _seo, extra) =>
    `${n} માં સ્વચ્છતા, બેસવાની વ્યવસ્થા અને સ્ટાફનો વ્યવહાર ઘણો સારો છે. ${f} ખૂબ જ ગમી. ${extra}`,
];

export const CAFE_RESTAURANT_HINDI_TEMPLATES: ReviewTemplateFn[] = [
  (n, f, _a1, _rest, _seo, extra) =>
    `${n} में खाना और सेवा दोनों बहुत अच्छे लगे। विशेष रूप से यहाँ की ${f} काफी पसंद आई। ${extra}फिर से आना चाहेंगे।`,
  (n, _f, a1, rest, _seo, extra) =>
    rest
      ? `आज ${n} में खाने का अनुभव बहुत बढ़िया रहा। यहाँ का ${a1} और ${rest} दोनों बहुत अच्छे थे। ${extra}`
      : `आज ${n} में खाने का अनुभव बहुत बढ़िया रहा। यहाँ का ${a1} काफी सराहनीय था। ${extra}`,
  (n, f, _a1, _rest, _seo, extra) =>
    `${n} का माहौल शांत और साफ-सुथरा है। स्टाफ का व्यवहार विनम्र है और ${f} बहुत बढ़िया रही। ${extra}`,
];

// ============================================================================
// 2. CLOTHING STORE TEMPLATE COLLECTION (50 EN + 4 Hinglish + 3 GU + 3 HI)
// ============================================================================
export const CLOTHING_STORE_EN_TEMPLATES: ReviewTemplateFn[] = [
  (n, f, _a1, _rest, _seo, extra) =>
    `Had a great shopping trip at ${n} today. Really liked the ${f} while picking out outfits. ${extra}Will gladly shop here again.`,
  (n, f, _a1, _rest, _seo, extra) =>
    `Visited ${n} to browse new arrivals and ended up finding exactly what I wanted. The ${f} made shopping easy. ${extra}`,
  (n, _f, a1, rest, _seo, extra) =>
    rest
      ? `Picked up a couple of outfits from ${n}. I was happy with the ${a1}, and the ${rest} made the visit even smoother. ${extra}`
      : `Picked up an outfit from ${n} today. I was very happy with the ${a1} throughout my visit. ${extra}`,
  (n, f, _a1, _rest, _seo, extra) =>
    `Comfortable trial rooms and well-organized racks at ${n}. I especially appreciated the ${f}. ${extra}`,
  (n, f, _a1, _rest, _seo, extra) =>
    `Shopped at ${n} for an upcoming family event. The ${f} helped me finalize my outfit without stress. ${extra}`,
  (n, f, _a1, _rest, _seo, extra) =>
    `Nice variety of styles and sizes in stock at ${n}. Particularly impressed by the ${f}. ${extra}Worth checking out.`,
  (n, _f, a1, rest, _seo, extra) =>
    rest
      ? `Stopped by ${n} over the weekend to update my wardrobe. Both ${a1} and ${rest} stood out nicely. ${extra}`
      : `Stopped by ${n} over the weekend to update my wardrobe. The ${a1} stood out right away. ${extra}`,
  (n, f, _a1, _rest, _seo, extra) =>
    `The staff at ${n} patiently showed multiple sizes and colors without being pushy. Also loved the ${f}. ${extra}`,
  (n, f, _a1, _rest, _seo, extra) =>
    `Good stitching and comfortable materials across the racks at ${n}. Very satisfied with the ${f}. ${extra}`,
  (n, f, _a1, _rest, _seo, extra) =>
    `Came to ${n} looking for casual wear and found fresh options right away. Pleased with the ${f}. ${extra}`,
  (n, _f, a1, rest, _seo, extra) =>
    rest
      ? `First time shopping at ${n} and it was a pleasant surprise. Really liked the ${a1} along with the ${rest}. ${extra}`
      : `First time shopping at ${n} and it was a pleasant surprise. Really liked the ${a1}. ${extra}`,
  (n, f, _a1, _rest, _seo, extra) =>
    `Clean store layout and good lighting made trying clothes on at ${n} very convenient. Big plus for the ${f}. ${extra}`,
  (n, f, _a1, _rest, _seo, extra) =>
    `Found outfits that actually fit well without needing heavy alterations at ${n}. Happy with the ${f}. ${extra}`,
  (n, f, _a1, _rest, _seo, extra) =>
    `Reasonable prices for the fabric feel and finish at ${n}. The ${f} stood out during my visit. ${extra}`,
  (n, _f, a1, rest, _seo, extra) =>
    rest
      ? `Went to ${n} with my family for festive shopping. Everyone appreciated the ${a1} and ${rest}. ${extra}`
      : `Went to ${n} with my family for festive shopping. Everyone appreciated the ${a1}. ${extra}`,
  (n, f, _a1, _rest, _seo, extra) =>
    `Easy to spot current seasonal styles at ${n}. My favorite part of the visit was the ${f}. ${extra}`,
  (n, f, _a1, _rest, _seo, extra) =>
    `Staff helped me pair tops and bottoms smoothly at ${n}. Great impression from the ${f}. ${extra}`,
  (n, f, _a1, _rest, _seo, extra) =>
    `Needed an outfit on short notice and ${n} had plenty of sizes ready. Really thankful for the ${f}. ${extra}`,
  (n, _f, a1, rest, _seo, extra) =>
    rest
      ? `Browsed ${n} for workwear today. The ${a1} felt reliable, and the ${rest} saved me a lot of time. ${extra}`
      : `Browsed ${n} for workwear today. The ${a1} made the selection process easy. ${extra}`,
  (n, f, _a1, _rest, _seo, extra) =>
    `Well-curated clothing sections with zero clutter at ${n}. Noticed how good the ${f} was across different styles. ${extra}`,
  (n, f, _a1, _rest, _seo, extra) =>
    `Bought a gift outfit at ${n} and the staff guided me well on sizing. Very pleased with the ${f}. ${extra}`,
  (n, f, _a1, _rest, _seo, extra) =>
    `Soft fabrics, clean finishing, and sensible price tags at ${n}. Especially liked the ${f}. ${extra}`,
  (n, _f, a1, rest, _seo, extra) =>
    rest
      ? `Tried several pieces in the fitting room at ${n}. The ${a1} and ${rest} made it easy to decide. ${extra}`
      : `Tried a few pieces in the fitting room at ${n}. The ${a1} made it easy to choose. ${extra}`,
  (n, f, _a1, _rest, _seo, extra) =>
    `A relaxed clothing store where you can browse at your own pace at ${n}. Happy with the ${f}. ${extra}`,
  (n, f, _a1, _rest, _seo, extra) =>
    `Returned to ${n} after buying from them earlier because the clothes hold up well after washes. Loved the ${f} again. ${extra}`,
  (n, f, _a1, _rest, _seo, extra) =>
    `Nice balance of classic staples and trendy designs at ${n}. Really appreciated the ${f}. ${extra}`,
  (n, _f, a1, rest, _seo, extra) =>
    rest
      ? `Shopping at ${n} felt effortless today. Highlight for me was the ${a1}, supported well by the ${rest}. ${extra}`
      : `Shopping at ${n} felt effortless today. Highlight for me was definitely the ${a1}. ${extra}`,
  (n, f, _a1, _rest, _seo, extra) =>
    `Billing was quick and the garments were neatly folded and packed at ${n}. Pleased with the ${f}. ${extra}`,
  (n, f, _a1, _rest, _seo, extra) =>
    `Every size I asked for was brought out quickly at ${n}. Impressed by the ${f}. ${extra}`,
  (n, f, _a1, _rest, _seo, extra) =>
    `Good range of colors and patterns to choose from at ${n}. The ${f} really stood out for me. ${extra}`,
  (n, _f, a1, rest, _seo, extra) =>
    rest
      ? `Dropped into ${n} just to look around and left with two bags. Loved the ${a1} and ${rest}. ${extra}`
      : `Dropped into ${n} just to look around and found a great piece. Loved the ${a1}. ${extra}`,
  (n, f, _a1, _rest, _seo, extra) =>
    `Fitting rooms were clean and mirrors had good lighting at ${n}. Overall happy with the ${f}. ${extra}`,
  (n, f, _a1, _rest, _seo, extra) =>
    `Helpful styling suggestions without any sales pressure at ${n}. Appreciated the ${f} during my visit. ${extra}`,
  (n, f, _a1, _rest, _seo, extra) =>
    `Fresh stock arrives regularly here at ${n}, so there is always something new to see. Really liked the ${f}. ${extra}`,
  (n, _f, a1, rest, _seo, extra) =>
    rest
      ? `Visited ${n} with friends to shop for an outing. Both ${a1} and ${rest} made it fun to pick outfits. ${extra}`
      : `Visited ${n} with friends to shop for an outing. The ${a1} made it fun to pick outfits. ${extra}`,
  (n, f, _a1, _rest, _seo, extra) =>
    `The fabric thickness and comfort stood out immediately when trying clothes at ${n}. Glad about the ${f}. ${extra}`,
  (n, f, _a1, _rest, _seo, extra) =>
    `Neat displays make it easy to compare styles and colors at ${n}. Very satisfied with the ${f}. ${extra}`,
  (n, f, _a1, _rest, _seo, extra) =>
    `Had a smooth exchange for a different size at ${n} with zero hassle. Also liked the ${f}. ${extra}`,
  (n, _f, a1, rest, _seo, extra) =>
    rest
      ? `Shopped at ${n} for daily wear essentials. Found solid value thanks to the ${a1} and ${rest}. ${extra}`
      : `Shopped at ${n} for daily wear essentials. Found solid value thanks to the ${a1}. ${extra}`,
  (n, f, _a1, _rest, _seo, extra) =>
    `Smartly arranged collections for different occasions at ${n}. Really enjoyed the ${f}. ${extra}`,
  (n, f, _a1, _rest, _seo, extra) =>
    `Polite staff members who know their inventory well at ${n}. Happy with the ${f}. ${extra}`,
  (n, f, _a1, _rest, _seo, extra) =>
    `Found trendy cuts and breathable fabrics together at ${n}. Standout aspects were the ${f}. ${extra}`,
  (n, _f, a1, rest, _seo, extra) =>
    rest
      ? `Picked up outfits for a trip at ${n}. Loved how the ${a1} paired with the ${rest}. ${extra}`
      : `Picked up outfits for a trip at ${n}. Loved the ${a1} in store today. ${extra}`,
  (n, f, _a1, _rest, _seo, extra) =>
    `Clean, welcoming clothing store with fair pricing at ${n}. Especially happy with the ${f}. ${extra}`,
  (n, f, _a1, _rest, _seo, extra) =>
    `Good stitching detail and true-to-size fits at ${n}. Appreciated the ${f} throughout my shopping. ${extra}`,
  (n, f, _a1, _rest, _seo, extra) =>
    `Could easily find both subtle basics and statement pieces at ${n}. Pleased with the ${f}. ${extra}`,
  (n, _f, a1, rest, _seo, extra) =>
    rest
      ? `Even during weekend rush, ${n} felt well managed. The ${a1} and ${rest} kept the shopping smooth. ${extra}`
      : `Even during weekend rush, ${n} felt well managed. The ${a1} kept my shopping smooth. ${extra}`,
  (n, f, _a1, _rest, _seo, extra) =>
    `Nice ambiance and attentive floor staff at ${n}. Really liked the ${f}. ${extra}Will come back next season.`,
  (n, f, _a1, _rest, _seo, extra) =>
    `Satisfied with the durability and look of the clothes from ${n}. Big plus for the ${f}. ${extra}`,
  (n, f, _a1, _rest, _seo, extra) =>
    `A dependable place to shop for well-made outfits at ${n}. Happy with the ${f}. ${extra}`,
];

export const CLOTHING_STORE_HINGLISH_TEMPLATES: ReviewTemplateFn[] = [
  (n, f, _a1, _rest, _seo, extra) =>
    `${n} me shopping karke kaafi accha laga. Yaha ki ${f} sach me pasand aayi. ${extra}Naye outfits lene dubara jarur aayenge.`,
  (n, _f, a1, rest, _seo, extra) =>
    rest
      ? `${n} me kapdo ka collection dekhne gaye the. Khaaskar ${a1} aur ${rest} dono kaafi acche lage. ${extra}`
      : `${n} me kapdo ka collection dekhne gaye the. Yaha ka ${a1} kaafi accha laga. ${extra}`,
  (n, f, _a1, _rest, _seo, extra) =>
    `Fitting room saaf hai aur staff size dikhane me kaafi helpful hai at ${n}. ${f} bhi badhiya lagi. ${extra}`,
  (n, f, _a1, _rest, _seo, extra) =>
    `Daily wear aur festive outfits dono ke liye ${n} accha store hai. Prices fair lage aur ${f} bhi pasand aayi. ${extra}`,
];

export const CLOTHING_STORE_GUJARATI_TEMPLATES: ReviewTemplateFn[] = [
  (n, f, _a1, _rest, _seo, extra) =>
    `${n} માં શોપિંગ કરવાનો અનુભવ ખૂબ સરસ રહ્યો. અહીંની ${f} ખાસ ગમી. ${extra}ફરીથી ખરીદી કરવા જરૂર આવીશું.`,
  (n, _f, a1, rest, _seo, extra) =>
    rest
      ? `આજે ${n} માં કપડાં જોવા ગયા હતા અને ઘણું સારું કલેક્શન મળ્યું. અહીંનું ${a1} અને ${rest} બંને ગમ્યા. ${extra}`
      : `આજે ${n} માં કપડાં જોવા ગયા હતા અને ઘણું સારું કલેક્શન મળ્યું. અહીંનું ${a1} ખાસ ગમ્યું. ${extra}`,
  (n, f, _a1, _rest, _seo, extra) =>
    `${n} માં કપડાંનું ફિટિંગ, ટ્રાયલ રૂમ અને સ્ટાફનો સહકાર બધું જ સરસ છે. ${f} ખૂબ જ ગમી. ${extra}`,
];

export const CLOTHING_STORE_HINDI_TEMPLATES: ReviewTemplateFn[] = [
  (n, f, _a1, _rest, _seo, extra) =>
    `${n} में खरीदारी करने का अनुभव बहुत अच्छा रहा। विशेष रूप से यहाँ की ${f} काफी पसंद आई। ${extra}फिर से आना चाहेंगे।`,
  (n, _f, a1, rest, _seo, extra) =>
    rest
      ? `आज ${n} में कपड़ों का कलेक्शन देखा और काफी पसंद आया। यहाँ का ${a1} और ${rest} दोनों बहुत अच्छे थे। ${extra}`
      : `आज ${n} में कपड़ों का कलेक्शन देखा और काफी पसंद आया। यहाँ का ${a1} बहुत अच्छा लगा। ${extra}`,
  (n, f, _a1, _rest, _seo, extra) =>
    `${n} में कपड़े, फिटिंग और स्टाफ की मदद सब कुछ बहुत बढ़िया रहा। ${f} सच में सराहनीय थी। ${extra}`,
];

// ============================================================================
// 3. HOTEL TEMPLATE COLLECTION (50 EN + 4 Hinglish + 3 GU + 3 HI)
// ============================================================================
export const HOTEL_EN_TEMPLATES: ReviewTemplateFn[] = [
  (n, f, _a1, _rest, _seo, extra) =>
    `Had a restful stay at ${n}. Really appreciated the ${f} throughout our trip. ${extra}Would gladly stay here again.`,
  (n, f, _a1, _rest, _seo, extra) =>
    `Checked into ${n} for a short trip and felt comfortable right away. The ${f} made our stay easy and pleasant. ${extra}`,
  (n, _f, a1, rest, _seo, extra) =>
    rest
      ? `Stayed at ${n} over the weekend. The ${a1} stood out immediately, and the ${rest} kept everything smooth. ${extra}`
      : `Stayed at ${n} over the weekend. The ${a1} stood out immediately during our visit. ${extra}`,
  (n, f, _a1, _rest, _seo, extra) =>
    `Clean linens, quiet hallways, and helpful front desk staff at ${n}. Especially happy with the ${f}. ${extra}`,
  (n, f, _a1, _rest, _seo, extra) =>
    `Check-in at ${n} took just a couple of minutes even after a late arrival. Pleased with the ${f} during our stay. ${extra}`,
  (n, f, _a1, _rest, _seo, extra) =>
    `Convenient location for getting around the city from ${n}. Also appreciated the ${f}. ${extra}Made travel simple.`,
  (n, _f, a1, rest, _seo, extra) =>
    rest
      ? `Booked a family room at ${n} and everyone slept comfortably. Both ${a1} and ${rest} were well looked after. ${extra}`
      : `Booked a family room at ${n} and everyone slept comfortably. The ${a1} was well looked after. ${extra}`,
  (n, f, _a1, _rest, _seo, extra) =>
    `Visited ${n} on a work trip and had a peaceful night. Very satisfied with the ${f}. ${extra}`,
  (n, f, _a1, _rest, _seo, extra) =>
    `Housekeeping kept everything neat and stocked each day at ${n}. Big plus for the ${f}. ${extra}`,
  (n, f, _a1, _rest, _seo, extra) =>
    `Warm welcome at reception and smooth checkout at ${n}. Particularly liked the ${f} during our nights here. ${extra}`,
  (n, _f, a1, rest, _seo, extra) =>
    rest
      ? `Enjoyed morning breakfast and quiet rooms at ${n}. Highlights for us were the ${a1} along with ${rest}. ${extra}`
      : `Enjoyed a comfortable stay at ${n}. The highlight for us was definitely the ${a1}. ${extra}`,
  (n, f, _a1, _rest, _seo, extra) =>
    `Room service arrived promptly and everything was piping hot at ${n}. Appreciated the ${f}. ${extra}`,
  (n, f, _a1, _rest, _seo, extra) =>
    `Well-maintained rooms, working AC, and good hot water pressure at ${n}. Happy with the ${f}. ${extra}`,
  (n, f, _a1, _rest, _seo, extra) =>
    `Stayed two nights at ${n} and felt well looked after by the staff. The ${f} made the stay relaxing. ${extra}`,
  (n, _f, a1, rest, _seo, extra) =>
    rest
      ? `First time staying at ${n} and had zero complaints. Between the ${a1} and ${rest}, everything ran smoothly. ${extra}`
      : `First time staying at ${n} and had a smooth visit. The ${a1} gave us a great impression. ${extra}`,
  (n, f, _a1, _rest, _seo, extra) =>
    `Comfortable mattresses and fresh pillows made a huge difference at ${n}. Also pleased with the ${f}. ${extra}`,
  (n, f, _a1, _rest, _seo, extra) =>
    `The hotel team at ${n} handled our luggage and early check-out request smoothly. Really liked the ${f}. ${extra}`,
  (n, f, _a1, _rest, _seo, extra) =>
    `Great base for exploring nearby spots while staying at ${n}. Very satisfied with the ${f}. ${extra}`,
  (n, _f, a1, rest, _seo, extra) =>
    rest
      ? `Travelled with parents and stayed at ${n}. Everyone appreciated the ${a1} as well as the ${rest}. ${extra}`
      : `Travelled with parents and stayed at ${n}. Everyone appreciated the ${a1}. ${extra}`,
  (n, f, _a1, _rest, _seo, extra) =>
    `Clean bathrooms, fresh towels, and tidy common areas at ${n}. Standout aspects were the ${f}. ${extra}`,
  (n, f, _a1, _rest, _seo, extra) =>
    `Steady Wi-Fi and a quiet workspace inside the room made ${n} great for business travel. Appreciated the ${f}. ${extra}`,
  (n, f, _a1, _rest, _seo, extra) =>
    `Easy parking and quick access to the main road at ${n}. Happy with the ${f} throughout the stay. ${extra}`,
  (n, _f, a1, rest, _seo, extra) =>
    rest
      ? `Spent a long weekend at ${n}. Noticed how consistent the ${a1} and ${rest} were every day. ${extra}`
      : `Spent a long weekend at ${n}. Noticed how consistent the ${a1} stayed every day. ${extra}`,
  (n, f, _a1, _rest, _seo, extra) =>
    `In-house dining at ${n} was fresh and convenient after a tiring travel day. Really liked the ${f}. ${extra}`,
  (n, f, _a1, _rest, _seo, extra) =>
    `Courteous bell staff and attentive room service made ${n} feel welcoming. Impressed by the ${f}. ${extra}`,
  (n, f, _a1, _rest, _seo, extra) =>
    `No street noise inside the room and good blackout curtains at ${n}. Pleased with the ${f}. ${extra}`,
  (n, _f, a1, rest, _seo, extra) =>
    rest
      ? `Needed an overnight stay near the city center and picked ${n}. Loved the ${a1} and ${rest}. ${extra}`
      : `Needed an overnight stay near the city center and picked ${n}. Loved the ${a1}. ${extra}`,
  (n, f, _a1, _rest, _seo, extra) =>
    `The facilities at ${n} were clean and properly maintained during our visit. Especially happy with the ${f}. ${extra}`,
  (n, f, _a1, _rest, _seo, extra) =>
    `Reception staff gave helpful local transport and dining tips at ${n}. Plus, the ${f} was great. ${extra}`,
  (n, f, _a1, _rest, _seo, extra) =>
    `Everything in the room worked properly, from lighting to air conditioning, at ${n}. Satisfied with the ${f}. ${extra}`,
  (n, _f, a1, rest, _seo, extra) =>
    rest
      ? `Checked in with friends for a wedding weekend at ${n}. The ${a1} and ${rest} made the group stay effortless. ${extra}`
      : `Checked in with friends for a weekend trip at ${n}. The ${a1} made our stay effortless. ${extra}`,
  (n, f, _a1, _rest, _seo, extra) =>
    `A calm, clean, and well-run hotel in ${n}. Our group really appreciated the ${f}. ${extra}`,
  (n, f, _a1, _rest, _seo, extra) =>
    `Quick response whenever we called reception or housekeeping at ${n}. Glad about the ${f}. ${extra}`,
  (n, f, _a1, _rest, _seo, extra) =>
    `Good breakfast spread and polite dining staff during our mornings at ${n}. Also enjoyed the ${f}. ${extra}`,
  (n, _f, a1, rest, _seo, extra) =>
    rest
      ? `Returned to ${n} on a second visit and had the same smooth experience. Both ${a1} and ${rest} stayed reliable. ${extra}`
      : `Returned to ${n} on a second visit and had the same smooth experience. The ${a1} stayed reliable. ${extra}`,
  (n, f, _a1, _rest, _seo, extra) =>
    `Spacious room layout with plenty of storage for luggage at ${n}. Pleased with the ${f}. ${extra}`,
  (n, f, _a1, _rest, _seo, extra) =>
    `Checked in early after a morning train and the staff accommodated us nicely at ${n}. Happy with the ${f}. ${extra}`,
  (n, f, _a1, _rest, _seo, extra) =>
    `Neat lobby, polite security, and clean elevators at ${n}. Standout parts of the stay were the ${f}. ${extra}`,
  (n, _f, a1, rest, _seo, extra) =>
    rest
      ? `Had a comfortable three-night stay at ${n}. Particularly appreciated the ${a1}, backed up by good ${rest}. ${extra}`
      : `Had a comfortable three-night stay at ${n}. Particularly appreciated the ${a1}. ${extra}`,
  (n, f, _a1, _rest, _seo, extra) =>
    `Room was spotless upon arrival and smelled fresh at ${n}. Very satisfied with the ${f}. ${extra}`,
  (n, f, _a1, _rest, _seo, extra) =>
    `Easy access to nearby shops and transit points from ${n}. Really liked the ${f}. ${extra}`,
  (n, f, _a1, _rest, _seo, extra) =>
    `Attentive hospitality without feeling intrusive at ${n}. The ${f} made our stay very pleasant. ${extra}`,
  (n, _f, a1, rest, _seo, extra) =>
    rest
      ? `Relaxed stay away from the rush at ${n}. Loved the ${a1} and appreciated the ${rest}. ${extra}`
      : `Relaxed stay away from the rush at ${n}. Loved the ${a1}. ${extra}`,
  (n, f, _a1, _rest, _seo, extra) =>
    `Everything promised at booking was ready when we arrived at ${n}. Happy with the ${f}. ${extra}`,
  (n, f, _a1, _rest, _seo, extra) =>
    `Enjoyed tea and snacks via room service at ${n}. Overall really pleased with the ${f}. ${extra}`,
  (n, f, _a1, _rest, _seo, extra) =>
    `Clean, well-lit rooms and attentive maintenance staff at ${n}. Appreciated the ${f}. ${extra}Would book again.`,
  (n, _f, a1, rest, _seo, extra) =>
    rest
      ? `Great stay for a short family vacation at ${n}. Everyone was happy with the ${a1} and ${rest}. ${extra}`
      : `Great stay for a short family vacation at ${n}. Everyone was happy with the ${a1}. ${extra}`,
  (n, f, _a1, _rest, _seo, extra) =>
    `Smooth billing and courteous farewell at check-out from ${n}. Especially liked the ${f}. ${extra}`,
  (n, f, _a1, _rest, _seo, extra) =>
    `A comfortable, dependable hotel stay at ${n}. Really glad we chose this place for its ${f}. ${extra}`,
  (n, f, _a1, _rest, _seo, extra) =>
    `Left ${n} feeling well rested after a smooth trip. Thankful to the team for the ${f}. ${extra}`,
];

export const HOTEL_HINGLISH_TEMPLATES: ReviewTemplateFn[] = [
  (n, f, _a1, _rest, _seo, extra) =>
    `${n} me stay kaafi comfortable aur peaceful raha. Yaha ki ${f} sach me pasand aayi. ${extra}Next trip par bhi yahi rukna chahenge.`,
  (n, _f, a1, rest, _seo, extra) =>
    rest
      ? `Family ke sath ${n} me ruke the aur kaafi accha experience raha. Khaaskar ${a1} aur ${rest} dono badhiya the. ${extra}`
      : `Family ke sath ${n} me ruke the aur kaafi accha experience raha. Yaha ka ${a1} bahut accha tha. ${extra}`,
  (n, f, _a1, _rest, _seo, extra) =>
    `Check-in fast tha aur rooms kaafi saaf-suthre the at ${n}. Staff polite hai aur ${f} bhi acchi lagi. ${extra}`,
  (n, f, _a1, _rest, _seo, extra) =>
    `Travel aur business stay dono ke liye ${n} kaafi convenient jagah hai. ${f} kaafi acchi thi. ${extra}`,
];

export const HOTEL_GUJARATI_TEMPLATES: ReviewTemplateFn[] = [
  (n, f, _a1, _rest, _seo, extra) =>
    `${n} ખાતે રોકાણનો અનુભવ ખૂબ જ આરામદાયક અને સરસ રહ્યો. અહીંની ${f} ખાસ ગમી. ${extra}ફરીથી જરૂર રોકાઈશું.`,
  (n, _f, a1, rest, _seo, extra) =>
    rest
      ? `પ્રવાસ દરમિયાન ${n} માં રોકાયા હતા અને બધી સુવિધાઓ ગમી. અહીંનું ${a1} અને ${rest} બંને સરસ હતા. ${extra}`
      : `પ્રવાસ દરમિયાન ${n} માં રોકાયા હતા અને બધી સુવિધાઓ ગમી. અહીંનું ${a1} ખાસ સરસ હતું. ${extra}`,
  (n, f, _a1, _rest, _seo, extra) =>
    `${n} માં રૂમની સ્વચ્છતા, ચેક-ઇન વ્યવસ્થા અને સ્ટાફની મહેમાનગતિ ઘણી સારી છે. ${f} ખૂબ જ ગમી. ${extra}`,
];

export const HOTEL_HINDI_TEMPLATES: ReviewTemplateFn[] = [
  (n, f, _a1, _rest, _seo, extra) =>
    `${n} में ठहरने का अनुभव बहुत आरामदायक और सुखद रहा। विशेष रूप से यहाँ की ${f} काफी पसंद आई। ${extra}अगली यात्रा पर फिर से यहीं ठहरेंगे।`,
  (n, _f, a1, rest, _seo, extra) =>
    rest
      ? `अपनी यात्रा के दौरान ${n} में रुके थे और सब कुछ व्यवस्थित लगा। यहाँ का ${a1} और ${rest} दोनों बहुत अच्छे थे। ${extra}`
      : `अपनी यात्रा के दौरान ${n} में रुके थे और सब कुछ व्यवस्थित लगा। यहाँ का ${a1} बहुत अच्छा था। ${extra}`,
  (n, f, _a1, _rest, _seo, extra) =>
    `${n} के कमरे साफ-सुथरे हैं और स्टाफ का व्यवहार बहुत अच्छा है। ${f} सच में सराहनीय रही। ${extra}`,
];

// ============================================================================
// GENERAL / LEGACY TEMPLATES (preserved for remaining categories)
// ============================================================================
const EN_TEMPLATES: ReviewTemplateFn[] = [
  (n, f, _a1, _rest, seo, extra) =>
    `Visited ${n} today and had a pleasant experience. The ${f} really stood out among ${seo.plural} in the area. ${extra}Would gladly return.`,
  (n, _f, a1, rest, seo, extra) =>
    rest
      ? `If you're looking for a dependable ${seo.singular} nearby, ${n} is a solid choice. The ${a1} really stood out, and the ${rest} made the visit even better. ${extra}`
      : `If you're looking for a dependable ${seo.singular} nearby, ${n} is a solid choice. The ${a1} really stood out. ${extra}`,
  (n, f, _a1, _rest, seo, extra) =>
    `Came by ${n} and was nicely impressed. One of the more reliable ${seo.localQuery}. Really appreciated the ${f}. ${extra}Will definitely be coming back soon.`,
  (n, f, _a1, _rest, seo, extra) =>
    `Had a smooth visit at ${n} today. Special appreciation for the ${f} compared to other ${seo.plural} around here. ${extra}Glad I stopped by.`,
  (n, _f, a1, rest, seo, extra) =>
    rest
      ? `Stopped by ${n} and had a genuinely good experience. Loved the ${a1}, and the team delivered well on the ${rest}. ${extra}A reliable option among local ${seo.plural}.`
      : `Stopped by ${n} and had a genuinely good experience. The ${a1} was well handled and the staff was welcoming. ${extra}`,
  (n, f, _a1, _rest, seo, extra) =>
    `Very pleased with my visit to ${n} for ${seo.highlightTerm}. The ${f} was consistent and well managed. ${extra}Happy to come back again.`,
];

const HINGLISH_TEMPLATES: ReviewTemplateFn[] = [
  (n, f, _a1, _rest, _seo, extra) =>
    `Bahut hi accha experience raha ${n} me! Yaha ki ${f} sach me pasand aayi. Staff ka nature bhi kaafi polite aur helpful hai. ${extra}Jarur visit karein.`,
  (n, _f, a1, rest, _seo, extra) =>
    rest
      ? `Agar aap ek acchi jagah dhundh rahe hain toh ${n} accha option hai. Yaha ka ${a1} sach me standout tha aur ${rest} bhi kaafi accha raha. ${extra}`
      : `Agar aap ek acchi jagah dhundh rahe hain toh ${n} accha option hai. Yaha ka ${a1} sach me standout tha. ${extra}`,
  (n, f, _a1, _rest, _seo, extra) =>
    `${n} me visit karke kaafi accha laga. Cleanliness, timely service aur ${f} sab kuch sahi tha. ${extra}Dubara jarur aayenge.`,
  (n, f, _a1, _rest, _seo, extra) =>
    `First time ${n} gaye the aur kaafi accha laga. ${f} was well handled by the courteous team. ${extra}Accha experience raha.`,
];

const GUJARATI_TEMPLATES: ReviewTemplateFn[] = [
  (n, f, _a1, _rest, _seo, extra) =>
    `${n} ની મુલાકાત ખૂબ જ સરસ રહી! ખાસ કરીને અહીંની ${f} ગમી. સ્ટાફ ખૂબ જ નમ્ર અને મદદગાર છે. ${extra}`,
  (n, _f, a1, rest, _seo, extra) =>
    rest
      ? `જો તમે કોઈ સારી જગ્યા શોધી રહ્યા હોવ, તો ${n} સારો વિકલ્પ છે. અહીંનું ${a1} અને ${rest} બંને ખૂબ જ ગમ્યા. ${extra}`
      : `જો તમે કોઈ સારી જગ્યા શોધી રહ્યા હોવ, તો ${n} સારો વિકલ્પ છે. અહીંનું ${a1} ખરેખર બહુ સરસ હતું. ${extra}`,
  (n, f, _a1, _rest, _seo, extra) =>
    `${n} ખાતેનો અમારો અનુભવ ઘણો સારો રહ્યો. અહીંની સુવિધા, સ્વચ્છતા અને ${f} બધું જ સરસ હતું. ${extra}`,
];

const HINDI_TEMPLATES: ReviewTemplateFn[] = [
  (n, f, _a1, _rest, _seo, extra) =>
    `${n} में बहुत ही अच्छा अनुभव रहा! विशेष रूप से यहाँ की ${f} सराहनीय थी। स्टाफ का व्यवहार विनम्र और सेवा अच्छी थी। ${extra}`,
  (n, _f, a1, rest, _seo, extra) =>
    rest
      ? `यदि आप एक अच्छी जगह की तलाश में हैं, तो ${n} बढ़िया विकल्प है। यहाँ की ${a1} और ${rest} दोनों बहुत अच्छी लगीं। ${extra}`
      : `यदि आप एक अच्छी जगह की तलाश में हैं, तो ${n} बढ़िया विकल्प है। यहाँ की ${a1} वास्तव में बहुत अच्छी लगी। ${extra}`,
  (n, f, _a1, _rest, _seo, extra) =>
    `${n} में आकर अच्छा लगा। यहाँ का माहौल, स्वच्छता और ${f} सभी कुछ बहुत बढ़िया था। ${extra}`,
];

export interface CategoryTemplateCollection {
  English: ReviewTemplateFn[];
  Hinglish: ReviewTemplateFn[];
  Gujarati: ReviewTemplateFn[];
  Hindi: ReviewTemplateFn[];
}

export const CATEGORY_TEMPLATES: Partial<Record<BusinessCategory, CategoryTemplateCollection>> = {
  "Restaurant / Café": {
    English: CAFE_RESTAURANT_EN_TEMPLATES,
    Hinglish: CAFE_RESTAURANT_HINGLISH_TEMPLATES,
    Gujarati: CAFE_RESTAURANT_GUJARATI_TEMPLATES,
    Hindi: CAFE_RESTAURANT_HINDI_TEMPLATES,
  },
  "Clothing / Fashion Store": {
    English: CLOTHING_STORE_EN_TEMPLATES,
    Hinglish: CLOTHING_STORE_HINGLISH_TEMPLATES,
    Gujarati: CLOTHING_STORE_GUJARATI_TEMPLATES,
    Hindi: CLOTHING_STORE_HINDI_TEMPLATES,
  },
  "Hotel / Accommodation": {
    English: HOTEL_EN_TEMPLATES,
    Hinglish: HOTEL_HINGLISH_TEMPLATES,
    Gujarati: HOTEL_GUJARATI_TEMPLATES,
    Hindi: HOTEL_HINDI_TEMPLATES,
  },
};

export function getTemplatesForCategory(
  category: string,
  lang: ReviewLanguage = "English"
): ReviewTemplateFn[] {
  const resolved = resolveCategoryKey(category);
  const collection = CATEGORY_TEMPLATES[resolved];
  if (collection && Array.isArray(collection[lang]) && collection[lang].length > 0) {
    return collection[lang];
  }
  if (lang === "Hinglish") return HINGLISH_TEMPLATES;
  if (lang === "Gujarati") return GUJARATI_TEMPLATES;
  if (lang === "Hindi") return HINDI_TEMPLATES;
  return EN_TEMPLATES;
}

export function getShuffledTemplateIndices(
  category: string,
  lang: ReviewLanguage = "English"
): number[] {
  const templates = getTemplatesForCategory(category, lang);
  const indices = templates.map((_, i) => i);
  return shuffleArray(indices);
}

export function generateReviewDraft(options: TemplateOptions): { draft: string; templateIndex: number } {
  const name = options.businessName.trim() || "this business";
  const attrs = options.selectedAttributes;
  const prev = options.previousIndex ?? -1;
  const lang = options.language || "English";
  const seo = getCategorySeoInfo(options.category);
  const extra = formatCustomHighlight(options.customHighlight, lang);

  // If no attributes selected, use the custom highlight or fallback note
  const formatted =
    attrs.length > 0 ? formatAttributesList(attrs) : options.customHighlight?.trim() || "overall experience";
  const firstAttr = attrs.length > 0 ? attrs[0].toLowerCase() : formatted;
  const restAttrs = attrs.length > 1 ? formatAttributesList(attrs.slice(1)) : "";

  const templateList = getTemplatesForCategory(options.category, lang);
  const total = templateList.length;

  let nextIndex: number;
  if (
    typeof options.templateIndex === "number" &&
    Number.isInteger(options.templateIndex) &&
    options.templateIndex >= 0 &&
    options.templateIndex < total
  ) {
    nextIndex = options.templateIndex;
  } else {
    nextIndex = Math.floor(Math.random() * total);
    if (nextIndex === prev && total > 1) {
      nextIndex = (nextIndex + 1) % total;
    }
  }

  const draft = templateList[nextIndex](name, formatted, firstAttr, restAttrs, seo, extra).trim();
  return { draft, templateIndex: nextIndex };
}
