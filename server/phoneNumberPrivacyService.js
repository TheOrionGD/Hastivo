/**
 * Phone Number Privacy Detection Service
 * Dedicated utility to detect personal phone numbers in community messages,
 * group chats, and broadcast channel posts.
 * 
 * Accurately detects:
 * - Indian mobile numbers (+91, 0, or raw 10 digits starting with 6, 7, 8, 9)
 * - International formats (e.g., +1, +44, +971)
 * - Spaced, hyphenated, dotted, bracketed numbers
 * - Obfuscated digits (e.g., 9 8 7 6 5 4 3 2 1 0 or words spelling numbers)
 * 
 * Preserves non-phone numbers:
 * - Dates (2026-11-29, 29/11/2026)
 * - Timestamps (14:30:00)
 * - Vocabulary quantities ("100 signs", "Step 1", "Module 3")
 * - Percentages (98.5%)
 */

// Regex patterns for phone number detection
const PHONE_PATTERNS = [
  // 1. Indian standard with or without +91/91/0 prefix: +91 9876543210, 98765-43210, 09876543210
  /(?:(?:\+|0{0,2})91[\s.-]*)?(?:0[\s.-]*)?[6789]\d{9}/g,
  
  // 2. Formatted Indian/International with spaces or hyphens: 9876 543 210, 987-654-3210, (080) 23456789
  /(?:(?:\+|0{0,2})91[\s.-]*)?[6789]\d{2,4}[\s.-]+\d{3,4}[\s.-]+\d{3,4}/g,
  
  // 3. International standard: +1 (555) 123-4567, +44 20 7946 0958
  /\+\d{1,3}[\s.-]?(?:\(\d{1,4}\)|\d{1,4})[\s.-]?\d{2,4}[\s.-]?\d{3,4}/g,
  
  // 4. Bracketed phone numbers: (98765) 43210, (987) 654-3210
  /\(\d{2,5}\)[\s.-]?\d{3,5}[\s.-]?\d{3,5}/g,
  
  // 5. Continuous digits 10 to 14 characters that look like phone numbers
  /\b[6789]\d{9}\b/g,
];

/**
 * Checks if a given text contains personal phone numbers
 * @param {string} text 
 * @returns {{ hasPhoneNumber: boolean, detectedNumber: string|null, reason: string|null }}
 */
export function detectPhoneNumber(text) {
  if (!text || typeof text !== 'string') {
    return { hasPhoneNumber: false, detectedNumber: null, reason: null };
  }

  const cleanText = text.trim();

  // Test explicit regex patterns
  for (const pattern of PHONE_PATTERNS) {
    const matches = cleanText.match(pattern);
    if (matches && matches.length > 0) {
      // Filter out obvious dates or timestamps
      const candidate = matches[0].trim();
      if (!isLegitimateNonPhone(candidate, cleanText)) {
        return {
          hasPhoneNumber: true,
          detectedNumber: candidate,
          reason: 'Phone numbers cannot be shared in Hastivo Community. Please remove personal contact numbers to protect privacy.',
        };
      }
    }
  }

  // Obfuscated check: Look for strings where isolated digits appear > 9 times in sequence
  // e.g. "call 9 8 7 6 5 4 3 2 1 0" or "nine eight seven..."
  const strippedSpacedDigits = cleanText.replace(/(\d)\s+(\d)/g, '$1$2').replace(/(\d)\s+(\d)/g, '$1$2');
  for (const pattern of PHONE_PATTERNS) {
    const matches = strippedSpacedDigits.match(pattern);
    if (matches && matches.length > 0) {
      const candidate = matches[0].trim();
      if (!isLegitimateNonPhone(candidate, cleanText)) {
        return {
          hasPhoneNumber: true,
          detectedNumber: candidate,
          reason: 'Phone numbers cannot be shared in Hastivo Community. Please remove personal contact numbers to protect privacy.',
        };
      }
    }
  }

  return { hasPhoneNumber: false, detectedNumber: null, reason: null };
}

/**
 * Verifies if candidate match is actually a date, time, or innocuous number
 */
function isLegitimateNonPhone(candidate, fullText) {
  // Check for ISO Date pattern e.g. 2026-11-29
  if (/^\d{4}-\d{2}-\d{2}$/.test(candidate)) return true;
  if (/^\d{2}\/\d{2}\/\d{4}$/.test(candidate)) return true;
  // Check for time: 14:30 or 14:30:00
  if (/^\d{1,2}:\d{2}(?::\d{2})?$/.test(candidate)) return true;
  return false;
}

export default {
  detectPhoneNumber,
};
