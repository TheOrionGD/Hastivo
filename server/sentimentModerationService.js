/**
 * Hastivo — AI Sentiment Moderation Service
 * Focus: -1 (Harsh/Toxic), 0 (Neutral), +1 (Positive/Encouraging)
 * Model: gemini-3.5-flash-lite
 * 
 * Secure design: Reads process.env.GEMINI_API_KEY.
 * If the key is not set, a local heuristic fallback is active so the application
 * continues to function without leaking or hardcoding secret keys.
 */

import https from 'https';

const GEMINI_MODEL = process.env.GEMINI_MODEL || 'gemini-3.5-flash-lite';
const GEMINI_API_URL = 'https://generativelanguage.googleapis.com/v1beta/models';

const HARSH_KEYWORDS = [
  'trash', 'garbage', 'idiot', 'noob', 'die', 'kill yourself', 'uninstall',
  'feeder', 'useless', 'report you', 'hate you', 'dumb', 'loser', 'fudge',
  'bastard', 'bitch', 'asshole', 'fuck', 'shit'
];

const POSITIVE_KEYWORDS = [
  'gg', 'great', 'awesome', 'clutch', 'wp', 'well played', 'teamwork',
  'good job', 'nice', 'helpful', 'love', 'fantastic', 'amazing', 'brother'
];

/**
 * Fallback heuristic sentiment analyzer when GEMINI_API_KEY is not configured.
 */
function localSentimentAnalysis(text) {
  const lower = text.toLowerCase();
  
  for (const word of HARSH_KEYWORDS) {
    if (lower.includes(word)) {
      return {
        score: -1,
        sentiment: 'negative',
        allowPost: false,
        reason: `Flagged harsh/toxic expression detected: "${word}".`,
        engine: 'local-fallback'
      };
    }
  }

  for (const word of POSITIVE_KEYWORDS) {
    if (lower.includes(word)) {
      return {
        score: 1,
        sentiment: 'positive',
        allowPost: true,
        reason: 'Positive, constructive, and friendly sentiment detected.',
        engine: 'local-fallback'
      };
    }
  }

  return {
    score: 0,
    sentiment: 'neutral',
    allowPost: true,
    reason: 'Neutral content suitable for posting.',
    engine: 'local-fallback'
  };
}

/**
 * Evaluates sentiment & harshness via Gemini AI with strictly structured JSON output.
 * @param {string} text - The post or comment text to evaluate.
 * @returns {Promise<{score: number, sentiment: string, allowPost: boolean, reason: string, engine: string}>}
 */
export async function analyzePostSentiment(text) {
  const apiKey = process.env.GEMINI_API_KEY;

  if (!text || typeof text !== 'string' || !text.trim()) {
    return {
      score: 0,
      sentiment: 'neutral',
      allowPost: false,
      reason: 'Empty text cannot be submitted.',
      engine: 'validation'
    };
  }

  // If no Gemini key is provided in environment variables, use rule-based fallback
  if (!apiKey) {
    return localSentimentAnalysis(text);
  }

  const systemInstruction = 
    'You are an automated gaming community content filter and sentiment evaluator. ' +
    'Score each sentence strictly according to the rule: ' +
    '-1 = Harsh, toxic, insulting, offensive, harassment, abusive, or self-harm/harmful words. ' +
    ' 0 = Neutral, informational, gameplay tactics, scheduling, or general questions. ' +
    '+1 = Positive, encouraging, friendly, sportsmanship, complimenting. ' +
    'Output strictly valid JSON matching: ' +
    '{"score": -1|0|1, "sentiment": "negative"|"neutral"|"positive", "allowPost": true|false, "reason": "brief reason"}. ' +
    'If score is -1, allowPost MUST ALWAYS be false.';

  const payload = JSON.stringify({
    contents: [{ parts: [{ text: `Evaluate this text: "${text.replace(/"/g, '\\"')}"` }] }],
    systemInstruction: { parts: [{ text: systemInstruction }] },
    generationConfig: {
      responseMimeType: 'application/json',
      temperature: 0.0
    }
  });

  return new Promise((resolve) => {
    const req = https.request(
      `${GEMINI_API_URL}/${GEMINI_MODEL}:generateContent?key=${apiKey}`,
      {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Content-Length': Buffer.byteLength(payload)
        },
        timeout: 6000
      },
      (res) => {
        let body = '';
        res.on('data', (chunk) => { body += chunk; });
        res.on('end', () => {
          try {
            const data = JSON.parse(body);
            if (data.error) {
              console.warn('[Gemini Moderation] API Error, falling back to local filter:', data.error.message);
              return resolve(localSentimentAnalysis(text));
            }

            const rawText = data.candidates?.[0]?.content?.parts?.[0]?.text;
            const parsed = JSON.parse(rawText);

            // Enforce harsh restriction integrity
            const isNegative = parsed.score === -1 || parsed.sentiment === 'negative';
            resolve({
              score: isNegative ? -1 : (parsed.score === 1 ? 1 : 0),
              sentiment: isNegative ? 'negative' : (parsed.score === 1 ? 'positive' : 'neutral'),
              allowPost: !isNegative && Boolean(parsed.allowPost),
              reason: parsed.reason || (isNegative ? 'Harsh words detected' : 'Allowed'),
              engine: 'gemini-ai'
            });
          } catch (err) {
            console.warn('[Gemini Moderation] Parse Error, using local fallback:', err.message);
            resolve(localSentimentAnalysis(text));
          }
        });
      }
    );

    req.on('error', (err) => {
      console.warn('[Gemini Moderation] Network Error, using local fallback:', err.message);
      resolve(localSentimentAnalysis(text));
    });

    req.on('timeout', () => {
      req.destroy();
      console.warn('[Gemini Moderation] Request timed out, using local fallback');
      resolve(localSentimentAnalysis(text));
    });

    req.write(payload);
    req.end();
  });
}
