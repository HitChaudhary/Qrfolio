export type CategoryKey = "cafe" | "clothing" | "hotel" | "other";

export function resolveCategoryKey(category: string): CategoryKey {
  const lower = (category || "").trim().toLowerCase();
  if (!lower) return "other";
  if (
    lower.includes("cafe") ||
    lower.includes("café") ||
    lower.includes("restaurant") ||
    lower.includes("dining") ||
    lower.includes("food") ||
    lower.includes("bakery")
  ) {
    return "cafe";
  }
  if (
    lower.includes("clothing") ||
    lower.includes("fashion") ||
    lower.includes("apparel") ||
    lower.includes("boutique") ||
    lower.includes("garment")
  ) {
    return "clothing";
  }
  if (
    lower.includes("hotel") ||
    lower.includes("accommodation") ||
    lower.includes("resort") ||
    lower.includes("stay") ||
    lower.includes("lodge")
  ) {
    return "hotel";
  }
  return "other";
}

type ServerTemplateFn = (
  n: string,
  f: string,
  a1: string,
  rest: string,
  extra: string,
  imp: string
) => string;

function formatTags(tags: string[]): { f: string; a1: string; rest: string } {
  const cleaned = tags.map((t) => t.trim().toLowerCase()).filter(Boolean);
  if (!cleaned.length) {
    return { f: "overall experience", a1: "overall experience", rest: "" };
  }
  const joinList = (arr: string[]) => {
    if (arr.length === 1) return arr[0];
    if (arr.length === 2) return `${arr[0]} and ${arr[1]}`;
    return `${arr.slice(0, -1).join(", ")}, and ${arr[arr.length - 1]}`;
  };
  return {
    f: joinList(cleaned),
    a1: cleaned[0],
    rest: cleaned.length > 1 ? joinList(cleaned.slice(1)) : "",
  };
}

const CAFE_EN: ServerTemplateFn[] = [
  (n, f, _a1, _rest, extra, imp) => `Had a lovely meal at ${n} today and really appreciated the ${f}.${extra}${imp}`,
  (n, f, _a1, _rest, extra, imp) => `Stopped by ${n} with friends where the ${f} made our dining visit memorable.${extra}${imp}`,
  (n, f, _a1, _rest, extra, imp) => `My visit to ${n} was refreshing, with everything about the ${f} well taken care of.${extra}${imp}`,
  (n, _f, a1, rest, extra, imp) =>
    rest
      ? `Went to ${n} for a quick bite and loved the ${a1} along with the ${rest}.${extra}${imp}`
      : `Went to ${n} for a quick bite and the ${a1} made it very enjoyable.${extra}${imp}`,
  (n, f, _a1, _rest, extra, imp) => `Clean seating and warm hospitality stood out at ${n}, especially the ${f}.${extra}${imp}`,
  (n, f, _a1, _rest, extra, imp) => `Visited ${n} over the weekend and the ${f} stood out right from the first dish.${extra}${imp}`,
  (n, f, _a1, _rest, extra, imp) => `Tried ${n} for the first time and liked the ${f} and comfortable dining space.${extra}${imp}`,
  (n, _f, a1, rest, extra, imp) =>
    rest
      ? `Dined at ${n} with family and everyone appreciated the ${a1} and ${rest}.${extra}${imp}`
      : `Dined at ${n} with family and the ${a1} stood out clearly for all of us.${extra}${imp}`,
  (n, f, _a1, _rest, extra, imp) => `Came into ${n} for lunch where the kitchen and serving team delivered great ${f}.${extra}${imp}`,
  (n, f, _a1, _rest, extra, imp) => `Great spot to unwind over food at ${n}, impressed by the ${f} throughout our meal.${extra}${imp}`,
  (n, f, _a1, _rest, extra, imp) => `Enjoyed a calm evening meal at ${n} with consistent ${f} even during busy hours.${extra}${imp}`,
  (n, _f, a1, rest, extra, imp) =>
    rest
      ? `Ordered a few dishes to share at ${n} and both ${a1} and ${rest} made it a fulfilling meal.${extra}${imp}`
      : `Ordered a meal at ${n} and the ${a1} came through nicely.${extra}${imp}`,
  (n, f, _a1, _rest, extra, imp) => `Dropped into ${n} for coffee and snacks, happy with the ${f} and polite service.${extra}${imp}`,
  (n, f, _a1, _rest, extra, imp) => `The atmosphere at ${n} felt inviting right away, especially the ${f}.${extra}${imp}`,
  (n, f, _a1, _rest, extra, imp) => `Freshly prepared dishes and attentive servers made ${n} a good dinner choice for ${f}.${extra}${imp}`,
  (n, _f, a1, rest, extra, imp) =>
    rest
      ? `Grabbed dinner at ${n} after work and liked the ${a1} while the ${rest} kept things easy.${extra}${imp}`
      : `Grabbed dinner at ${n} after work where the ${a1} made for a pleasant evening.${extra}${imp}`,
  (n, f, _a1, _rest, extra, imp) => `Satisfying portions and fair pricing at ${n}, with ${f} standing out most.${extra}${imp}`,
  (n, f, _a1, _rest, extra, imp) => `Caught up with a friend at ${n} and enjoyed the ${f} without ever feeling rushed.${extra}${imp}`,
  (n, f, _a1, _rest, extra, imp) => `Everything arrived hot and fresh at ${n}, and our group appreciated the ${f}.${extra}${imp}`,
  (n, _f, a1, rest, extra, imp) =>
    rest
      ? `First time dining at ${n} and both the ${a1} and ${rest} left a welcoming impression.${extra}${imp}`
      : `First time dining at ${n} and the ${a1} gave a very welcoming impression.${extra}${imp}`,
  (n, f, _a1, _rest, extra, imp) => `Nice spot for a relaxed breakfast at ${n} where the ${f} started our morning right.${extra}${imp}`,
  (n, f, _a1, _rest, extra, imp) => `Stopped by ${n} for dependable food without fuss and was once again happy with the ${f}.${extra}${imp}`,
  (n, f, _a1, _rest, extra, imp) => `Well-balanced flavors and neat table setup at ${n}, really appreciating the ${f}.${extra}${imp}`,
  (n, _f, a1, rest, extra, imp) =>
    rest
      ? `The menu at ${n} offered plenty of tempting dishes, and we liked the ${a1} and ${rest}.${extra}${imp}`
      : `The menu at ${n} had plenty of appealing options, especially the ${a1}.${extra}${imp}`,
  (n, f, _a1, _rest, extra, imp) => `Stopped at ${n} for a light snack and ended up ordering more because of the ${f}.${extra}${imp}`,
  (n, f, _a1, _rest, extra, imp) => `Dining at ${n} felt comfortable and unhurried with impressive ${f}.${extra}${imp}`,
  (n, f, _a1, _rest, extra, imp) => `Our table at ${n} was served promptly with a smile, and we enjoyed the ${f}.${extra}${imp}`,
  (n, _f, a1, rest, extra, imp) =>
    rest
      ? `Celebrated a family outing at ${n} where everyone noted the ${a1} as well as the ${rest}.${extra}${imp}`
      : `Celebrated a family outing at ${n} where everyone appreciated the ${a1}.${extra}${imp}`,
  (n, f, _a1, _rest, extra, imp) => `Good hygiene and tasty dishes made ${n} stand out today, especially for ${f}.${extra}${imp}`,
  (n, f, _a1, _rest, extra, imp) => `Even on a busy evening at ${n}, we got seated quickly and enjoyed the ${f}.${extra}${imp}`,
  (n, f, _a1, _rest, extra, imp) => `Liked the cozy vibe inside ${n} and how smooth the ${f} felt.${extra}${imp}`,
  (n, _f, a1, rest, extra, imp) =>
    rest
      ? `Tried house specials at ${n} where the ${a1} and ${rest} completed the meal nicely.${extra}${imp}`
      : `Tried a house special at ${n} today and the ${a1} made it very satisfying.${extra}${imp}`,
  (n, f, _a1, _rest, extra, imp) => `Came to ${n} for a quiet meal and liked the ${f} and steady service.${extra}${imp}`,
  (n, f, _a1, _rest, extra, imp) => `Neat plating and authentic flavors at ${n}, with our table liking the ${f}.${extra}${imp}`,
  (n, f, _a1, _rest, extra, imp) => `Everything on the table at ${n} tasted freshly made, highlighted by the ${f}.${extra}${imp}`,
  (n, _f, a1, rest, extra, imp) =>
    rest
      ? `Enjoyed a late lunch at ${n} and appreciated both the ${a1} and ${rest}.${extra}${imp}`
      : `Enjoyed a late lunch at ${n} and genuinely appreciated the ${a1}.${extra}${imp}`,
  (n, f, _a1, _rest, extra, imp) => `Friendly staff and tidy tables at ${n} made for a pleasant time with great ${f}.${extra}${imp}`,
  (n, f, _a1, _rest, extra, imp) => `Had dinner with colleagues at ${n} and the ${f} deserved a special mention.${extra}${imp}`,
  (n, f, _a1, _rest, extra, imp) => `Good value for the portion sizes served at ${n}, especially the ${f}.${extra}${imp}`,
  (n, _f, a1, rest, extra, imp) =>
    rest
      ? `Walked into ${n} for drinks and stayed for food too after enjoying the ${a1} and ${rest}.${extra}${imp}`
      : `Walked into ${n} for a drink and enjoyed the ${a1} during our break.${extra}${imp}`,
  (n, f, _a1, _rest, extra, imp) => `Clean dining tables and tasty plates at ${n} made for a stress-free dinner and great ${f}.${extra}${imp}`,
  (n, f, _a1, _rest, extra, imp) => `Servers at ${n} checked on us politely without hovering, and we liked the ${f}.${extra}${imp}`,
  (n, f, _a1, _rest, extra, imp) => `Brought out-of-town guests to ${n} and everyone praised the ${f}.${extra}${imp}`,
  (n, _f, a1, rest, extra, imp) =>
    rest
      ? `Nice mix of classic and new dishes at ${n} where ${a1} and ${rest} stood out.${extra}${imp}`
      : `Nice menu choices and comfortable seating at ${n}, especially the ${a1}.${extra}${imp}`,
  (n, f, _a1, _rest, extra, imp) => `Quick order turnaround and pleasant background music at ${n} paired well with the ${f}.${extra}${imp}`,
  (n, f, _a1, _rest, extra, imp) => `Had a comforting meal at ${n} after a long day, noticing the ${f} right away.${extra}${imp}`,
  (n, f, _a1, _rest, extra, imp) => `From ordering to paying the bill, ${n} ran smoothly and the ${f} stood out.${extra}${imp}`,
  (n, _f, a1, rest, extra, imp) =>
    rest
      ? `Visited ${n} again and stayed impressed by the consistent ${a1} and ${rest}.${extra}${imp}`
      : `Visited ${n} again and stayed impressed by the consistent ${a1}.${extra}${imp}`,
  (n, f, _a1, _rest, extra, imp) => `Good food served with genuine warmth at ${n}, leaving us pleased with the ${f}.${extra}${imp}`,
  (n, f, _a1, _rest, extra, imp) => `Enjoyed the calm dining vibe and flavors at ${n}, especially the ${f}.${extra}${imp}`,
];

const CLOTHING_EN: ServerTemplateFn[] = [
  (n, f, _a1, _rest, extra, imp) => `Had a pleasant shopping trip at ${n} today and really liked the ${f}.${extra}${imp}`,
  (n, f, _a1, _rest, extra, imp) => `Visited ${n} to browse new arrivals and the ${f} made picking outfits easy.${extra}${imp}`,
  (n, _f, a1, rest, extra, imp) =>
    rest
      ? `Picked up outfits from ${n} and was happy with the ${a1} as well as the ${rest}.${extra}${imp}`
      : `Picked up an outfit from ${n} today and was happy with the ${a1}.${extra}${imp}`,
  (n, f, _a1, _rest, extra, imp) => `Comfortable trial rooms and neat racks at ${n}, especially appreciating the ${f}.${extra}${imp}`,
  (n, f, _a1, _rest, extra, imp) => `Shopped at ${n} for a family event where the ${f} helped me decide quickly.${extra}${imp}`,
  (n, f, _a1, _rest, extra, imp) => `Good variety of styles and sizes in stock at ${n}, with ${f} standing out.${extra}${imp}`,
  (n, _f, a1, rest, extra, imp) =>
    rest
      ? `Stopped by ${n} over the weekend and both ${a1} and ${rest} stood out nicely.${extra}${imp}`
      : `Stopped by ${n} over the weekend and the ${a1} stood out right away.${extra}${imp}`,
  (n, f, _a1, _rest, extra, imp) => `Staff at ${n} showed multiple sizes patiently without being pushy, and I liked the ${f}.${extra}${imp}`,
  (n, f, _a1, _rest, extra, imp) => `Good stitching and comfortable fabrics across the racks at ${n}, pleased with the ${f}.${extra}${imp}`,
  (n, f, _a1, _rest, extra, imp) => `Came to ${n} for casual wear and found fresh options right away, happy with the ${f}.${extra}${imp}`,
  (n, _f, a1, rest, extra, imp) =>
    rest
      ? `First time shopping at ${n} and really liked the ${a1} along with the ${rest}.${extra}${imp}`
      : `First time shopping at ${n} and really liked the ${a1}.${extra}${imp}`,
  (n, f, _a1, _rest, extra, imp) => `Clean store layout and bright lighting at ${n} made trying clothes convenient alongside the ${f}.${extra}${imp}`,
  (n, f, _a1, _rest, extra, imp) => `Found outfits at ${n} that fit well without heavy alterations, satisfied with the ${f}.${extra}${imp}`,
  (n, f, _a1, _rest, extra, imp) => `Fair prices for the fabric feel and finish at ${n}, with ${f} standing out.${extra}${imp}`,
  (n, _f, a1, rest, extra, imp) =>
    rest
      ? `Went to ${n} with family for festive shopping and everyone liked the ${a1} and ${rest}.${extra}${imp}`
      : `Went to ${n} with family for festive shopping and everyone liked the ${a1}.${extra}${imp}`,
  (n, f, _a1, _rest, extra, imp) => `Easy to spot seasonal styles at ${n}, and the highlight for me was the ${f}.${extra}${imp}`,
  (n, f, _a1, _rest, extra, imp) => `Staff helped pair outfits smoothly at ${n}, adding to a great impression of the ${f}.${extra}${imp}`,
  (n, f, _a1, _rest, extra, imp) => `Needed an outfit on short notice and ${n} had sizes ready, really thankful for the ${f}.${extra}${imp}`,
  (n, _f, a1, rest, extra, imp) =>
    rest
      ? `Browsed ${n} for workwear where the ${a1} and ${rest} saved me a lot of time.${extra}${imp}`
      : `Browsed ${n} for workwear and the ${a1} made choosing easy.${extra}${imp}`,
  (n, f, _a1, _rest, extra, imp) => `Well-curated clothing sections without clutter at ${n}, showing strong ${f}.${extra}${imp}`,
  (n, f, _a1, _rest, extra, imp) => `Bought a gift outfit at ${n} with helpful sizing guidance and great ${f}.${extra}${imp}`,
  (n, f, _a1, _rest, extra, imp) => `Soft fabrics, clean finishing, and sensible prices at ${n}, especially liking the ${f}.${extra}${imp}`,
  (n, _f, a1, rest, extra, imp) =>
    rest
      ? `Tried several pieces in the fitting room at ${n} where ${a1} and ${rest} made deciding easy.${extra}${imp}`
      : `Tried a few pieces in the fitting room at ${n} and the ${a1} made it easy to choose.${extra}${imp}`,
  (n, f, _a1, _rest, extra, imp) => `A relaxed clothing store at ${n} where you can browse at your pace, happy with the ${f}.${extra}${imp}`,
  (n, f, _a1, _rest, extra, imp) => `Returned to ${n} because their clothes hold up well after washes, enjoying the ${f} again.${extra}${imp}`,
  (n, f, _a1, _rest, extra, imp) => `Nice balance of classic staples and newer designs at ${n}, appreciating the ${f}.${extra}${imp}`,
  (n, _f, a1, rest, extra, imp) =>
    rest
      ? `Shopping at ${n} felt effortless today thanks to the ${a1} and ${rest}.${extra}${imp}`
      : `Shopping at ${n} felt effortless today thanks to the ${a1}.${extra}${imp}`,
  (n, f, _a1, _rest, extra, imp) => `Billing was quick and garments were neatly packed at ${n}, pleased with the ${f}.${extra}${imp}`,
  (n, f, _a1, _rest, extra, imp) => `Every size I asked for at ${n} was brought out promptly, impressed by the ${f}.${extra}${imp}`,
  (n, f, _a1, _rest, extra, imp) => `Good range of colors and patterns at ${n}, with the ${f} standing out clearly.${extra}${imp}`,
  (n, _f, a1, rest, extra, imp) =>
    rest
      ? `Dropped into ${n} to browse and picked up two outfits after liking the ${a1} and ${rest}.${extra}${imp}`
      : `Dropped into ${n} to browse and found a great piece with good ${a1}.${extra}${imp}`,
  (n, f, _a1, _rest, extra, imp) => `Clean fitting rooms and good mirrors at ${n} made shopping comfortable alongside the ${f}.${extra}${imp}`,
  (n, f, _a1, _rest, extra, imp) => `Helpful styling advice without sales pressure at ${n}, appreciating the ${f}.${extra}${imp}`,
  (n, f, _a1, _rest, extra, imp) => `Fresh stock arrives regularly at ${n} and I really liked the ${f} today.${extra}${imp}`,
  (n, _f, a1, rest, extra, imp) =>
    rest
      ? `Visited ${n} with friends and both ${a1} and ${rest} made picking outfits fun.${extra}${imp}`
      : `Visited ${n} with friends and the ${a1} made picking outfits fun.${extra}${imp}`,
  (n, f, _a1, _rest, extra, imp) => `Fabric comfort stood out immediately when trying clothes at ${n}, glad about the ${f}.${extra}${imp}`,
  (n, f, _a1, _rest, extra, imp) => `Neat displays made comparing styles simple at ${n}, satisfied with the ${f}.${extra}${imp}`,
  (n, f, _a1, _rest, extra, imp) => `Had a smooth size exchange at ${n} with zero hassle and liked the ${f}.${extra}${imp}`,
  (n, _f, a1, rest, extra, imp) =>
    rest
      ? `Shopped at ${n} for daily wear essentials and got solid value from the ${a1} and ${rest}.${extra}${imp}`
      : `Shopped at ${n} for daily wear essentials and got solid value from the ${a1}.${extra}${imp}`,
  (n, f, _a1, _rest, extra, imp) => `Smartly arranged collections for different occasions at ${n}, enjoying the ${f}.${extra}${imp}`,
  (n, f, _a1, _rest, extra, imp) => `Polite floor staff who know their inventory well at ${n}, happy with the ${f}.${extra}${imp}`,
  (n, f, _a1, _rest, extra, imp) => `Found trendy cuts and breathable fabrics at ${n}, noticing the ${f}.${extra}${imp}`,
  (n, _f, a1, rest, extra, imp) =>
    rest
      ? `Picked up outfits for a trip at ${n} and loved how the ${a1} paired with the ${rest}.${extra}${imp}`
      : `Picked up outfits for a trip at ${n} and loved the ${a1} in store.${extra}${imp}`,
  (n, f, _a1, _rest, extra, imp) => `Clean, welcoming store with fair pricing at ${n}, especially happy with the ${f}.${extra}${imp}`,
  (n, f, _a1, _rest, extra, imp) => `Good stitching detail and true-to-size fits at ${n}, appreciating the ${f}.${extra}${imp}`,
  (n, f, _a1, _rest, extra, imp) => `Found both subtle basics and statement pieces at ${n}, pleased with the ${f}.${extra}${imp}`,
  (n, _f, a1, rest, extra, imp) =>
    rest
      ? `Even during weekend rush, ${n} stayed well managed and the ${a1} and ${rest} kept things smooth.${extra}${imp}`
      : `Even during weekend rush, ${n} stayed well managed and the ${a1} kept things smooth.${extra}${imp}`,
  (n, f, _a1, _rest, extra, imp) => `Nice store ambience and attentive staff at ${n}, really liking the ${f}.${extra}${imp}`,
  (n, f, _a1, _rest, extra, imp) => `Satisfied with the durability and look of outfits from ${n}, big plus for the ${f}.${extra}${imp}`,
  (n, f, _a1, _rest, extra, imp) => `A dependable place to shop for well-made clothes at ${n}, happy with the ${f}.${extra}${imp}`,
];

const HOTEL_EN: ServerTemplateFn[] = [
  (n, f, _a1, _rest, extra, imp) => `Had a restful stay at ${n} and appreciated the ${f} throughout our trip.${extra}${imp}`,
  (n, f, _a1, _rest, extra, imp) => `Checked into ${n} for a short trip where the ${f} made our stay easy and pleasant.${extra}${imp}`,
  (n, _f, a1, rest, extra, imp) =>
    rest
      ? `Stayed at ${n} over the weekend where the ${a1} and ${rest} kept everything smooth.${extra}${imp}`
      : `Stayed at ${n} over the weekend and the ${a1} stood out immediately.${extra}${imp}`,
  (n, f, _a1, _rest, extra, imp) => `Clean linens, quiet hallways, and helpful front desk staff at ${n}, happy with the ${f}.${extra}${imp}`,
  (n, f, _a1, _rest, extra, imp) => `Check-in at ${n} took just a couple of minutes after a late arrival, pleased with the ${f}.${extra}${imp}`,
  (n, f, _a1, _rest, extra, imp) => `Convenient location for getting around from ${n}, and also appreciated the ${f}.${extra}${imp}`,
  (n, _f, a1, rest, extra, imp) =>
    rest
      ? `Booked a family room at ${n} and everyone liked the ${a1} and ${rest}.${extra}${imp}`
      : `Booked a family room at ${n} and everyone slept well thanks to the ${a1}.${extra}${imp}`,
  (n, f, _a1, _rest, extra, imp) => `Visited ${n} on a work trip and had a peaceful night with great ${f}.${extra}${imp}`,
  (n, f, _a1, _rest, extra, imp) => `Housekeeping kept everything neat and stocked daily at ${n}, big plus for the ${f}.${extra}${imp}`,
  (n, f, _a1, _rest, extra, imp) => `Warm welcome at reception and smooth checkout at ${n}, liking the ${f} during our stay.${extra}${imp}`,
  (n, _f, a1, rest, extra, imp) =>
    rest
      ? `Enjoyed our nights at ${n}, highlighted by the ${a1} along with ${rest}.${extra}${imp}`
      : `Enjoyed a comfortable stay at ${n}, highlighted by the ${a1}.${extra}${imp}`,
  (n, f, _a1, _rest, extra, imp) => `Room service arrived promptly with hot food at ${n}, appreciating the ${f}.${extra}${imp}`,
  (n, f, _a1, _rest, extra, imp) => `Well-maintained rooms, working AC, and good water pressure at ${n}, happy with the ${f}.${extra}${imp}`,
  (n, f, _a1, _rest, extra, imp) => `Stayed two nights at ${n} and felt well looked after by the staff, with relaxing ${f}.${extra}${imp}`,
  (n, _f, a1, rest, extra, imp) =>
    rest
      ? `First time staying at ${n} and both the ${a1} and ${rest} ran smoothly.${extra}${imp}`
      : `First time staying at ${n} and the ${a1} gave a great impression.${extra}${imp}`,
  (n, f, _a1, _rest, extra, imp) => `Comfortable mattresses and fresh pillows made a difference at ${n}, pleased with the ${f}.${extra}${imp}`,
  (n, f, _a1, _rest, extra, imp) => `The team at ${n} handled luggage and early checkout smoothly, and we liked the ${f}.${extra}${imp}`,
  (n, f, _a1, _rest, extra, imp) => `Great base for exploring nearby spots while staying at ${n}, satisfied with the ${f}.${extra}${imp}`,
  (n, _f, a1, rest, extra, imp) =>
    rest
      ? `Travelled with parents to ${n} and everyone appreciated the ${a1} and ${rest}.${extra}${imp}`
      : `Travelled with parents to ${n} and everyone appreciated the ${a1}.${extra}${imp}`,
  (n, f, _a1, _rest, extra, imp) => `Clean bathrooms, fresh towels, and tidy common areas at ${n}, standout for ${f}.${extra}${imp}`,
  (n, f, _a1, _rest, extra, imp) => `Steady Wi-Fi and a quiet workspace inside the room at ${n} paired well with the ${f}.${extra}${imp}`,
  (n, f, _a1, _rest, extra, imp) => `Easy parking and quick main-road access at ${n}, happy with the ${f} throughout.${extra}${imp}`,
  (n, _f, a1, rest, extra, imp) =>
    rest
      ? `Spent a long weekend at ${n} and noticed how consistent the ${a1} and ${rest} stayed.${extra}${imp}`
      : `Spent a long weekend at ${n} and noticed how consistent the ${a1} stayed.${extra}${imp}`,
  (n, f, _a1, _rest, extra, imp) => `In-house dining at ${n} was fresh after a long travel day, really liking the ${f}.${extra}${imp}`,
  (n, f, _a1, _rest, extra, imp) => `Courteous staff and attentive room service made ${n} welcoming with great ${f}.${extra}${imp}`,
  (n, f, _a1, _rest, extra, imp) => `No street noise inside the room and restful sleep at ${n}, pleased with the ${f}.${extra}${imp}`,
  (n, _f, a1, rest, extra, imp) =>
    rest
      ? `Picked ${n} for an overnight city stay and loved the ${a1} and ${rest}.${extra}${imp}`
      : `Picked ${n} for an overnight city stay and loved the ${a1}.${extra}${imp}`,
  (n, f, _a1, _rest, extra, imp) => `Facilities at ${n} were clean and properly maintained, especially happy with the ${f}.${extra}${imp}`,
  (n, f, _a1, _rest, extra, imp) => `Reception gave helpful local transit tips at ${n}, and the ${f} was great.${extra}${imp}`,
  (n, f, _a1, _rest, extra, imp) => `Everything in the room worked properly at ${n}, leaving us satisfied with the ${f}.${extra}${imp}`,
  (n, _f, a1, rest, extra, imp) =>
    rest
      ? `Stayed with friends at ${n} where the ${a1} and ${rest} made the group trip effortless.${extra}${imp}`
      : `Stayed with friends at ${n} where the ${a1} made the trip effortless.${extra}${imp}`,
  (n, f, _a1, _rest, extra, imp) => `A calm, clean, and well-run hotel at ${n}, with our group appreciating the ${f}.${extra}${imp}`,
  (n, f, _a1, _rest, extra, imp) => `Quick response whenever we called reception or housekeeping at ${n}, glad about the ${f}.${extra}${imp}`,
  (n, f, _a1, _rest, extra, imp) => `Good breakfast spread and polite dining staff at ${n}, also enjoying the ${f}.${extra}${imp}`,
  (n, _f, a1, rest, extra, imp) =>
    rest
      ? `Returned to ${n} on a second visit and both ${a1} and ${rest} stayed reliable.${extra}${imp}`
      : `Returned to ${n} on a second visit and the ${a1} stayed reliable.${extra}${imp}`,
  (n, f, _a1, _rest, extra, imp) => `Spacious room layout with good luggage storage at ${n}, pleased with the ${f}.${extra}${imp}`,
  (n, f, _a1, _rest, extra, imp) => `Early morning arrival was handled warmly by staff at ${n}, happy with the ${f}.${extra}${imp}`,
  (n, f, _a1, _rest, extra, imp) => `Neat lobby, polite security, and clean elevators at ${n}, standing out for ${f}.${extra}${imp}`,
  (n, _f, a1, rest, extra, imp) =>
    rest
      ? `Had a comfortable three-night stay at ${n}, appreciating the ${a1} and ${rest}.${extra}${imp}`
      : `Had a comfortable three-night stay at ${n}, appreciating the ${a1}.${extra}${imp}`,
  (n, f, _a1, _rest, extra, imp) => `Room was spotless upon arrival and smelled fresh at ${n}, satisfied with the ${f}.${extra}${imp}`,
  (n, f, _a1, _rest, extra, imp) => `Easy access to nearby shops and transit from ${n}, really liking the ${f}.${extra}${imp}`,
  (n, f, _a1, _rest, extra, imp) => `Attentive hospitality without feeling intrusive at ${n}, making the ${f} memorable.${extra}${imp}`,
  (n, _f, a1, rest, extra, imp) =>
    rest
      ? `Relaxed stay away from the rush at ${n}, loving the ${a1} and ${rest}.${extra}${imp}`
      : `Relaxed stay away from the rush at ${n}, loving the ${a1}.${extra}${imp}`,
  (n, f, _a1, _rest, extra, imp) => `Everything promised at booking was ready upon arrival at ${n}, happy with the ${f}.${extra}${imp}`,
  (n, f, _a1, _rest, extra, imp) => `Enjoyed tea and snacks via room service at ${n}, very pleased with the ${f}.${extra}${imp}`,
  (n, f, _a1, _rest, extra, imp) => `Clean, well-lit rooms and attentive maintenance at ${n}, appreciating the ${f}.${extra}${imp}`,
  (n, _f, a1, rest, extra, imp) =>
    rest
      ? `Great stay for a short family vacation at ${n} with happy ${a1} and ${rest}.${extra}${imp}`
      : `Great stay for a short family vacation at ${n} with great ${a1}.${extra}${imp}`,
  (n, f, _a1, _rest, extra, imp) => `Smooth billing and courteous farewell at check-out from ${n}, liking the ${f}.${extra}${imp}`,
  (n, f, _a1, _rest, extra, imp) => `A comfortable, dependable stay at ${n}, glad we chose it for its ${f}.${extra}${imp}`,
  (n, f, _a1, _rest, extra, imp) => `Left ${n} feeling well rested after a smooth trip, thankful for the ${f}.${extra}${imp}`,
];

const NON_EN_BY_CATEGORY: Record<Exclude<CategoryKey, "other">, Record<"hinglish" | "gujarati" | "hindi", ServerTemplateFn[]>> = {
  cafe: {
    hinglish: [
      (n, f, _a1, _rest, extra, imp) => `${n} me khana aur time dono kaafi accha raha, khaaskar ${f} pasand aayi.${extra}${imp}`,
      (n, _f, a1, rest, extra, imp) =>
        rest
          ? `Aaj ${n} me lunch ke liye gaye the aur ${a1} aur ${rest} dono badhiya the.${extra}${imp}`
          : `Aaj ${n} me lunch ke liye gaye the aur yaha ka ${a1} bahut accha laga.${extra}${imp}`,
      (n, f, _a1, _rest, extra, imp) => `${n} ka seating aur mahaul comfortable hai, aur ${f} bhi acchi lagi.${extra}${imp}`,
      (n, f, _a1, _rest, extra, imp) => `Snacks aur chai ke liye ${n} kaafi sahi jagah hai, staff polite hai aur ${f} acchi thi.${extra}${imp}`,
    ],
    gujarati: [
      (n, f, _a1, _rest, extra, imp) => `${n} ખાતે જમવાનો અનુભવ ખૂબ સરસ રહ્યો, ખાસ કરીને અહીંની ${f} ગમી.${extra}${imp}`,
      (n, _f, a1, rest, extra, imp) =>
        rest
          ? `આજે ${n} માં ભોજન ખૂબ ગમ્યું, અહીંનું ${a1} અને ${rest} બંને સરસ હતા.${extra}${imp}`
          : `આજે ${n} માં ભોજન ખૂબ ગમ્યું, અહીંનું ${a1} ખાસ સરસ હતું.${extra}${imp}`,
      (n, f, _a1, _rest, extra, imp) => `${n} માં સ્વચ્છતા, બેસવાની વ્યવસ્થા અને ${f} ઘણી સારી રહી.${extra}${imp}`,
    ],
    hindi: [
      (n, f, _a1, _rest, extra, imp) => `${n} में खाना और सेवा दोनों बहुत अच्छे लगे, विशेष रूप से यहाँ की ${f} पसंद आई।${extra}${imp}`,
      (n, _f, a1, rest, extra, imp) =>
        rest
          ? `आज ${n} में खाने का अनुभव बढ़िया रहा, यहाँ का ${a1} और ${rest} दोनों अच्छे थे।${extra}${imp}`
          : `आज ${n} में खाने का अनुभव बढ़िया रहा, यहाँ का ${a1} सराहनीय था।${extra}${imp}`,
      (n, f, _a1, _rest, extra, imp) => `${n} का माहौल साफ-सुथरा है, स्टाफ विनम्र है और ${f} बहुत बढ़िया रही।${extra}${imp}`,
    ],
  },
  clothing: {
    hinglish: [
      (n, f, _a1, _rest, extra, imp) => `${n} me shopping karke kaafi accha laga, yaha ki ${f} sach me pasand aayi.${extra}${imp}`,
      (n, _f, a1, rest, extra, imp) =>
        rest
          ? `${n} me kapdo ka collection dekha aur ${a1} aur ${rest} dono kaafi acche lage.${extra}${imp}`
          : `${n} me kapdo ka collection dekha aur yaha ka ${a1} kaafi accha laga.${extra}${imp}`,
      (n, f, _a1, _rest, extra, imp) => `Fitting room saaf hai aur ${n} ka staff helpful hai, ${f} bhi badhiya lagi.${extra}${imp}`,
      (n, f, _a1, _rest, extra, imp) => `Daily aur festive wear ke liye ${n} accha store hai, prices fair aur ${f} pasand aayi.${extra}${imp}`,
    ],
    gujarati: [
      (n, f, _a1, _rest, extra, imp) => `${n} માં શોપિંગ કરવાનો અનુભવ સરસ રહ્યો, ખાસ કરીને ${f} ગમી.${extra}${imp}`,
      (n, _f, a1, rest, extra, imp) =>
        rest
          ? `આજે ${n} માં કપડાંનું સારું કલેક્શન મળ્યું, અહીંનું ${a1} અને ${rest} બંને ગમ્યા.${extra}${imp}`
          : `આજે ${n} માં કપડાંનું સારું કલેક્શન મળ્યું, અહીંનું ${a1} ખાસ ગમ્યું.${extra}${imp}`,
      (n, f, _a1, _rest, extra, imp) => `${n} માં ફિટિંગ, ટ્રાયલ રૂમ અને ${f} બધું જ સરસ રહ્યું.${extra}${imp}`,
    ],
    hindi: [
      (n, f, _a1, _rest, extra, imp) => `${n} में खरीदारी करने का अनुभव अच्छा रहा, विशेष रूप से यहाँ की ${f} पसंद आई।${extra}${imp}`,
      (n, _f, a1, rest, extra, imp) =>
        rest
          ? `आज ${n} में कपड़ों का कलेक्शन देखा, यहाँ का ${a1} और ${rest} दोनों बहुत अच्छे थे।${extra}${imp}`
          : `आज ${n} में कपड़ों का कलेक्शन देखा और यहाँ का ${a1} बहुत अच्छा लगा।${extra}${imp}`,
      (n, f, _a1, _rest, extra, imp) => `${n} में कपड़े, फिटिंग और ${f} सब कुछ बहुत बढ़िया रहा।${extra}${imp}`,
    ],
  },
  hotel: {
    hinglish: [
      (n, f, _a1, _rest, extra, imp) => `${n} me stay kaafi comfortable raha, yaha ki ${f} sach me pasand aayi.${extra}${imp}`,
      (n, _f, a1, rest, extra, imp) =>
        rest
          ? `Family ke sath ${n} me ruke the aur ${a1} aur ${rest} dono badhiya the.${extra}${imp}`
          : `Family ke sath ${n} me ruke the aur yaha ka ${a1} bahut accha tha.${extra}${imp}`,
      (n, f, _a1, _rest, extra, imp) => `Check-in fast tha aur ${n} ke rooms saaf-suthre the, ${f} bhi acchi lagi.${extra}${imp}`,
      (n, f, _a1, _rest, extra, imp) => `Travel stay ke liye ${n} convenient jagah hai aur ${f} kaafi acchi thi.${extra}${imp}`,
    ],
    gujarati: [
      (n, f, _a1, _rest, extra, imp) => `${n} ખાતે રોકાણ આરામદાયક રહ્યું, ખાસ કરીને અહીંની ${f} ગમી.${extra}${imp}`,
      (n, _f, a1, rest, extra, imp) =>
        rest
          ? `પ્રવાસ દરમિયાન ${n} માં રોકાયા હતા, અહીંનું ${a1} અને ${rest} બંને સરસ હતા.${extra}${imp}`
          : `પ્રવાસ દરમિયાન ${n} માં રોકાયા હતા, અહીંનું ${a1} ખાસ સરસ હતું.${extra}${imp}`,
      (n, f, _a1, _rest, extra, imp) => `${n} માં રૂમની સ્વચ્છતા, ચેક-ઇન અને ${f} ઘણી સારી રહી.${extra}${imp}`,
    ],
    hindi: [
      (n, f, _a1, _rest, extra, imp) => `${n} में ठहरने का अनुभव आरामदायक रहा, विशेष रूप से यहाँ की ${f} पसंद आई।${extra}${imp}`,
      (n, _f, a1, rest, extra, imp) =>
        rest
          ? `यात्रा के दौरान ${n} में रुके थे, यहाँ का ${a1} और ${rest} दोनों बहुत अच्छे थे।${extra}${imp}`
          : `यात्रा के दौरान ${n} में रुके थे, यहाँ का ${a1} बहुत अच्छा था।${extra}${imp}`,
      (n, f, _a1, _rest, extra, imp) => `${n} के कमरे साफ-सुथरे हैं, स्टाफ विनम्र है और ${f} सराहनीय रही।${extra}${imp}`,
    ],
  },
};

export function generateCategoryFallbackDraft(options: {
  businessName: string;
  category: string;
  selectedTags: string[];
  personalMention?: string;
  improvementNote?: string;
  language: string;
  attempt: number;
  templateIndex?: number;
}): string | null {
  const catKey = resolveCategoryKey(options.category);
  if (catKey === "other") return null;

  const lang = (options.language || "en").toLowerCase();
  const n = options.businessName.trim() || "this place";
  const { f, a1, rest } = formatTags(options.selectedTags);
  const mention = options.personalMention?.trim();
  const impText = options.improvementNote?.trim();

  const extra = mention
    ? lang === "hinglish"
      ? ` Khaaskar ${mention} kaafi accha laga.`
      : lang === "gujarati"
      ? ` ખાસ કરીને ${mention} ખૂબ સરસ રહ્યું.`
      : lang === "hindi"
      ? ` विशेष रूप से ${mention} बहुत बढ़िया था।`
      : ` Really enjoyed the ${mention} as well.`
    : "";

  const imp = impText
    ? lang === "hinglish"
      ? ` Agar ${impText.toLowerCase()} thoda behtar ho jaye toh aur accha hoga.`
      : lang === "gujarati"
      ? ` જો ${impText} થોડું સુધરે તો વધુ સારું રહેશે.`
      : lang === "hindi"
      ? ` यदि ${impText} में थोड़ा सुधार हो जाए तो और भी अच्छा रहेगा।`
      : ` It would be even nicer if ${impText.toLowerCase()} could be improved a bit.`
    : "";

  let list: ServerTemplateFn[];
  if (lang === "hinglish" || lang === "gujarati" || lang === "hindi") {
    list = NON_EN_BY_CATEGORY[catKey][lang];
  } else {
    list = catKey === "cafe" ? CAFE_EN : catKey === "clothing" ? CLOTHING_EN : HOTEL_EN;
  }

  const baseIdx =
    typeof options.templateIndex === "number" && Number.isInteger(options.templateIndex)
      ? Math.abs(options.templateIndex)
      : Math.floor(Math.random() * list.length);
  const idx = (baseIdx + options.attempt) % list.length;

  return list[idx](n, f, a1, rest, extra, imp).trim();
}
