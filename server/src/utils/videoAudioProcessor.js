/**
 * Video Audio Processor
 * Mirrors AccessibilityProject/app.py:
 *   1. Save base64 video to temp file
 *   2. Extract 16 kHz mono WAV using ffmpeg
 *   3. Transcribe with OpenAI Whisper (Python) into timestamped segments
 *   4. Clean transcript & return structured segments
 */

import fs from 'fs';
import os from 'os';
import path from 'path';
import { execFile } from 'child_process';
import { promisify } from 'util';
import { cleanTranscriptText } from './islGlossConverter.js';

const execFileAsync = promisify(execFile);

const PYTHON_WHISPER_SCRIPT = `
import json, sys, whisper
audio_path = sys.argv[1]
model = whisper.load_model("base")
result = model.transcribe(audio_path, language="en", fp16=False)
segments = [
    {
        "id": seg["id"],
        "start": round(seg["start"], 2),
        "end": round(seg["end"], 2),
        "raw": seg["text"].strip(),
    }
    for seg in result.get("segments", [])
]
print(json.dumps({"segments": segments}))
`;

/**
 * Extract audio from base64 video and transcribe with Whisper.
 * @param {string} videoBase64
 * @returns {Promise<{success: boolean, segments?: Array, fullText?: string, reason?: string}>}
 */
export async function extractAndTranscribeVideoAudio(videoBase64) {
  let tmpDir = null;
  try {
    tmpDir = await fs.promises.mkdtemp(path.join(os.tmpdir(), 'hastivo-asr-'));
    const videoPath = path.join(tmpDir, 'input.mp4');
    const audioPath = path.join(tmpDir, 'audio.wav');

    const base64Data = videoBase64.includes(',') ? videoBase64.split(',')[1] : videoBase64;
    await fs.promises.writeFile(videoPath, Buffer.from(base64Data, 'base64'));

    // Step 1: Extract 16 kHz mono WAV with ffmpeg
    await execFileAsync(
      'ffmpeg',
      ['-i', videoPath, '-ar', '16000', '-ac', '1', '-y', audioPath],
      { timeout: 60000 }
    );

    // Step 2: Transcribe with Whisper
    const pythonCmd = process.env.PYTHON_BIN || 'python';
    const { stdout } = await execFileAsync(
      pythonCmd,
      ['-c', PYTHON_WHISPER_SCRIPT, audioPath],
      { timeout: 120000, maxBuffer: 10 * 1024 * 1024 }
    );

    const parsed = JSON.parse(stdout.trim());
    const segments = (parsed.segments || []).map((seg) => {
      const clean = cleanTranscriptText(seg.raw);
      return {
        id: seg.id,
        start: seg.start,
        end: seg.end,
        raw: seg.raw,
        clean,
        word_count: clean ? clean.split(/\s+/).length : 0,
      };
    });

    const fullText = segments.map((s) => s.clean).filter(Boolean).join(' ').trim();
    return { success: true, segments, fullText };
  } catch (err) {
    return {
      success: false,
      reason: err?.message || 'Audio extraction or Whisper transcription unavailable',
    };
  } finally {
    if (tmpDir) {
      fs.promises.rm(tmpDir, { recursive: true, force: true }).catch(() => {});
    }
  }
}


