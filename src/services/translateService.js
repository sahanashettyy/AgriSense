const { PHRASE_BANK } = require("../data/mocks");

const LANGUAGE_NAMES = {
  hi: "Hindi",
  mr: "Marathi",
  ta: "Tamil",
  te: "Telugu",
  kn: "Kannada",
  bn: "Bengali",
  en: "English",
};

/**
 * Phrase-bank translation with graceful passthrough for unknown text.
 * Never throws — demo-safe.
 */
function translateText(text, targetLang = "hi") {
  const lang = String(targetLang || "hi").trim().toLowerCase();
  const source = String(text ?? "");

  if (!source.trim()) {
    return {
      original_text: source,
      translated_text: source,
      target_language: lang,
      language_name: LANGUAGE_NAMES[lang] || lang,
      method: "passthrough",
    };
  }

  if (lang === "en") {
    return {
      original_text: source,
      translated_text: source,
      target_language: "en",
      language_name: "English",
      method: "passthrough",
    };
  }

  const bank = PHRASE_BANK[lang];
  if (!bank) {
    return {
      original_text: source,
      translated_text: `[${lang}] ${source}`,
      target_language: lang,
      language_name: LANGUAGE_NAMES[lang] || lang,
      method: "prefixed-fallback",
      note: "Unsupported language code — prefixed original text for demo continuity.",
    };
  }

  const lower = source.toLowerCase();
  const exact = bank[lower];
  if (exact) {
    return {
      original_text: source,
      translated_text: exact,
      target_language: lang,
      language_name: LANGUAGE_NAMES[lang],
      method: "phrase-bank",
    };
  }

  // Replace known phrases inside longer sentences
  let translated = source;
  const entries = Object.entries(bank).sort((a, b) => b[0].length - a[0].length);
  let replaced = false;
  for (const [en, local] of entries) {
    const re = new RegExp(en.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"), "ig");
    if (re.test(translated)) {
      translated = translated.replace(re, local);
      replaced = true;
    }
  }

  if (replaced) {
    return {
      original_text: source,
      translated_text: translated,
      target_language: lang,
      language_name: LANGUAGE_NAMES[lang],
      method: "phrase-bank-partial",
    };
  }

  return {
    original_text: source,
    translated_text: `${source} (${LANGUAGE_NAMES[lang]} translation pending)`,
    target_language: lang,
    language_name: LANGUAGE_NAMES[lang],
    method: "annotated-fallback",
    note: "No exact phrase match — annotated original preserved for UI demo.",
  };
}

module.exports = { translateText, LANGUAGE_NAMES };
