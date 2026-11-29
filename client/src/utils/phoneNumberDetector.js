/**
 * Client-side Phone Number Privacy Detection
 * Mirrors backend phoneNumberPrivacyService.js to provide instant feedback as user types.
 */

const PHONE_PATTERNS = [
  /(?:(?:\+|0{0,2})91[\s.-]*)?(?:0[\s.-]*)?[6789]\d{9}/g,
  /(?:(?:\+|0{0,2})91[\s.-]*)?[6789]\d{2,4}[\s.-]+\d{3,4}[\s.-]+\d{3,4}/g,
  /\+\d{1,3}[\s.-]?(?:\(\d{1,4}\)|\d{1,4})[\s.-]?\d{2,4}[\s.-]?\d{3,4}/g,
  /\(\d{2,5}\)[\s.-]?\d{3,5}[\s.-]?\d{3,5}/g,
  /\b[6789]\d{9}\b/g,
];

function isLegitimateNonPhone(candidate) {
  if (/^\d{4}-\d{2}-\d{2}$/.test(candidate)) return true;
  if (/^\d{2}\/\d{2}\/\d{4}$/.test(candidate)) return true;
  if (/^\d{1,2}:\d{2}(?::\d{2})?$/.test(candidate)) return true;
  return false;
}

export function detectPhoneNumber(text) {
  if (!text || typeof text !== "string") {
    return { hasPhoneNumber: false, reason: null };
  }

  const cleanText = text.trim();

  for (const pattern of PHONE_PATTERNS) {
    const matches = cleanText.match(pattern);
    if (matches && matches.length > 0) {
      const candidate = matches[0].trim();
      if (!isLegitimateNonPhone(candidate)) {
        return {
          hasPhoneNumber: true,
          reason:
            "Phone numbers cannot be shared in Hastivo Community. Please remove personal numbers before sending.",
        };
      }
    }
  }

  // Obfuscated check (digits separated by spaces)
  const strippedSpacedDigits = cleanText
    .replace(/(\d)\s+(\d)/g, "$1$2")
    .replace(/(\d)\s+(\d)/g, "$1$2");
  for (const pattern of PHONE_PATTERNS) {
    const matches = strippedSpacedDigits.match(pattern);
    if (matches && matches.length > 0) {
      const candidate = matches[0].trim();
      if (!isLegitimateNonPhone(candidate)) {
        return {
          hasPhoneNumber: true,
          reason:
            "Phone numbers cannot be shared in Hastivo Community. Please remove personal numbers before sending.",
        };
      }
    }
  }

  return { hasPhoneNumber: false, reason: null };
}

export default detectPhoneNumber;
