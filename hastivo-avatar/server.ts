import 'dotenv/config';
import express from 'express';
import path from 'path';
import { fileURLToPath } from 'url';
import { createServer as createViteServer } from 'vite';
import { GoogleGenAI } from '@google/genai';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const port = Number(process.env.PORT) || 3000;

const ai = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY,
  httpOptions: { headers: { 'User-Agent': 'aistudio-build' } },
});

const VERIFIED_IDS: Record<'ISL' | 'ASL', string[]> = {
  ISL: [
    'isl_neutral',
    'isl_namaste',
    'isl_hello',
    'isl_thank_you',
    'isl_please',
    'isl_help',
    'isl_yes',
    'isl_no',
    'isl_friend',
    'isl_welcome',
    'isl_one',
    'isl_two',
    'isl_three',
    'isl_four',
    'isl_five',
    'isl_open_palm',
    'isl_closed_fist',
    'isl_finger_spread',
    'isl_index_pointing',
    'isl_thumb_opposition',
  ],
  ASL: [
    'asl_neutral',
    'asl_hello',
    'asl_i_love_you',
    'asl_thank_you',
    'asl_yes',
    'asl_no',
    'asl_one',
    'asl_two',
    'asl_three',
    'asl_four',
    'asl_five',
    'asl_open_palm',
    'asl_closed_fist',
    'asl_finger_spread',
    'asl_index_pointing',
    'asl_thumb_opposition',
  ],
};

async function startServer() {
  const app = express();
  app.use(express.json({ limit: '1mb' }));

  app.post('/api/translate-sign', async (req, res) => {
    try {
      const { message, language } = req.body ?? {};
      const lang: 'ISL' | 'ASL' = language === 'ASL' ? 'ASL' : 'ISL';

      if (typeof message !== 'string' || !message.trim()) {
        res.status(400).json({ error: 'Please enter a message for Hastivo.' });
        return;
      }

      if (!process.env.GEMINI_API_KEY) {
        res.status(503).json({
          error: 'GEMINI_API_KEY is not configured. Add your key in Settings > Secrets, or use the local Signs tab.',
        });
        return;
      }

      const allowedIds = VERIFIED_IDS[lang];

      const interaction = await ai.interactions.create({
        model: 'gemini-helium',
        input: `User message (${lang}): ${message.trim().slice(0, 800)}`,
        system_instruction:
          `You are Hastivo, a robotic two-hand sign-language assistant configured strictly for ${lang === 'ISL' ? 'Indian Sign Language (ISL)' : 'American Sign Language (ASL)'}. ` +
          'Never mix signs from another sign language. ' +
          'Reply concisely (1 to 2 sentences, no markdown, no emojis). ' +
          `Choose ONLY verified gestureIds from this exact list: ${allowedIds.join(', ')}. ` +
          'If a concept asked by the user has no matching verified gestureId in this list, put that word in missingTokens instead of fabricating a gestureId.',
        store: false,
        generation_config: {
          thinking_level: 'low',
        },
        response_format: {
          type: 'text',
          mime_type: 'application/json',
          schema: {
            type: 'object',
            properties: {
              reply: { type: 'string' },
              gestureIds: {
                type: 'array',
                items: { type: 'string' },
              },
              missingTokens: {
                type: 'array',
                items: { type: 'string' },
              },
            },
            required: ['reply', 'gestureIds', 'missingTokens'],
          },
        },
      });

      const raw = interaction.output_text?.trim();
      if (!raw) {
        res.status(502).json({ error: 'Empty response returned from translation service.' });
        return;
      }

      const parsed = JSON.parse(raw);
      const reply =
        typeof parsed.reply === 'string' && parsed.reply.trim() ? parsed.reply.trim() : raw;
      const rawIds: unknown[] = Array.isArray(parsed.gestureIds) ? parsed.gestureIds : [];
      const rawMissing: unknown[] = Array.isArray(parsed.missingTokens) ? parsed.missingTokens : [];

      const validIds: string[] = [];
      const missingTokens: string[] = rawMissing
        .filter((t): t is string => typeof t === 'string' && t.trim().length > 0)
        .map((t) => t.trim());

      for (const candidate of rawIds) {
        if (typeof candidate !== 'string') continue;
        if (allowedIds.includes(candidate)) {
          validIds.push(candidate);
        } else {
          missingTokens.push(candidate);
        }
      }

      res.json({
        language: lang,
        sequenceId: `${lang.toLowerCase()}_srv_${Date.now().toString(36)}`,
        reply,
        gestureIds: validIds.slice(0, 6),
        missingTokens: Array.from(new Set(missingTokens)).slice(0, 8),
        matchedTokens: validIds.slice(0, 6),
      });
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Unable to reach Hastivo sign translation service.';
      console.error('[/api/translate-sign error]', msg);
      res.status(500).json({ error: msg });
    }
  });

  const isProd = process.env.NODE_ENV === 'production';
  if (!isProd) {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.resolve(__dirname, 'dist');
    app.use(express.static(distPath));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(port, '0.0.0.0', () => {
    console.log(`Hastivo sign-language server listening on http://localhost:${port}`);
  });
}

startServer().catch((err) => {
  console.error('Server boot failed:', err);
  process.exit(1);
});
