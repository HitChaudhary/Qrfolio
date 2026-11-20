import assert from "node:assert";
import {
  BANNED_PHRASES,
  countSentences,
  hasBannedPhrase,
  jaccardSimilarity,
  isTooSimilar,
  generateDraftWithGemini,
  generateLocalCompliantDraft,
} from "../src/services/geminiDraft.ts";

console.log("=== RUNNING GEMINI DRAFT & RULES TESTS ===\n");

// 1. Test Banned Phrases Detection
console.log("Test 1: Verify banned phrases detection");
for (const phrase of BANNED_PHRASES) {
  const sample = `This place is ${phrase} and great!`;
  assert.strictEqual(hasBannedPhrase(sample), true, `Must detect banned phrase: ${phrase}`);
}
assert.strictEqual(hasBannedPhrase("I really enjoyed the visit and service."), false, "Clean phrase should not be banned");
console.log("✓ Passed");

// 2. Test Sentence Count
console.log("\nTest 2: Verify sentence count");
assert.strictEqual(countSentences("Great experience."), 1);
assert.strictEqual(countSentences("Great experience. Loved the food! Will return."), 3);
assert.strictEqual(countSentences("One. Two. Three! Four? Five."), 5);
console.log("✓ Passed");

// 3. Test Jaccard Similarity
console.log("\nTest 3: Verify Jaccard similarity");
const text1 = "Loved the coffee and the calm atmosphere here.";
const text2 = "Loved the coffee and the calm atmosphere here.";
assert.strictEqual(jaccardSimilarity(text1, text2), 1.0, "Identical texts must have similarity 1.0");

const text3 = "Visited this place for haircuts and massage.";
assert.ok(jaccardSimilarity(text1, text3) < 0.2, "Dissimilar texts must have low similarity");

const prevDrafts = [text1];
assert.strictEqual(isTooSimilar("Loved the coffee and the calm atmosphere here today.", prevDrafts), true, "High overlap must be flagged as too similar");
assert.strictEqual(isTooSimilar(text3, prevDrafts), false, "Different content must not be flagged");
console.log("✓ Passed");

// 4. Test Draft Generation for all supported languages
console.log("\nTest 4: Generate drafts across languages");
const languages = ["en", "hinglish", "gujarati", "hindi"];

async function runLangTests() {
  for (const lang of languages) {
    const result = await generateDraftWithGemini({
      businessName: "Chai Shai Cafe",
      category: "Restaurant / Café",
      cityArea: "Ahmedabad",
      selectedTags: ["Food quality"],
      personalMention: "bun maska",
      improvementNote: "parking",
      language: lang,
      previousDrafts: [],
    });

    assert.ok(result.draft, `Draft must be generated for ${lang}`);
    assert.strictEqual(hasBannedPhrase(result.draft), false, `No banned phrases in ${lang}`);
    const sentences = countSentences(result.draft);
    assert.ok(sentences >= 1 && sentences <= 4, `Sentences must be between 1 and 4 for ${lang}, got ${sentences}`);
    console.log(`[${lang}] Draft:`, result.draft);
  }
  console.log("✓ Passed all languages");
}

runLangTests().then(() => {
  console.log("\n🎉 ALL GEMINI DRAFT TESTS PASSED!");
  process.exit(0);
}).catch((err) => {
  console.error(err);
  process.exit(1);
});
